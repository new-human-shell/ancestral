import AVFoundation
import Foundation

enum MP3 {
    private enum Failure: LocalizedError {
        case source, encoder

        var errorDescription: String? {
            switch self {
            case .source: return "This file has no audio track that iOS can read."
            case .encoder: return "Couldn’t finish encoding the MP3."
            }
        }
    }

    // AVFoundation decodes the first audio track, including a track in a video.
    // Keep just one chunk of interleaved, 16-bit stereo PCM in memory at a time.
    static func encode(from input: URL, to output: URL, progress: @escaping (Double) -> Bool) async throws {
        guard progress(0) else { throw CancellationError() }
        let asset = AVURLAsset(url: input)
        guard let track = try await asset.loadTracks(withMediaType: .audio).first else {
            throw Failure.source
        }
        let duration = try await asset.load(.duration).seconds
        let descriptions = try await track.load(.formatDescriptions)
        let rate = descriptions.first.flatMap { CMAudioFormatDescriptionGetStreamBasicDescription($0) }?.pointee.mSampleRate
        let sampleRate = (rate ?? 44100) >= 48000 ? 48000 : 44100
        let reader = try AVAssetReader(asset: asset)
        let source = AVAssetReaderAudioMixOutput(audioTracks: [track], audioSettings: [
            AVFormatIDKey: kAudioFormatLinearPCM,
            AVSampleRateKey: Double(sampleRate),
            AVNumberOfChannelsKey: 2,
            AVLinearPCMBitDepthKey: 16,
            AVLinearPCMIsBigEndianKey: false,
            AVLinearPCMIsFloatKey: false,
            AVLinearPCMIsNonInterleaved: false
        ])
        guard reader.canAdd(source) else { throw Failure.source }
        reader.add(source)
        guard reader.startReading() else { throw Failure.source }
        defer { if reader.status == .reading { reader.cancelReading() } }

        guard let encoder = lame_init() else { throw Failure.encoder }
        defer { lame_close(encoder) }
        // With no automatic ID3v2 prefix the reserved Xing frame starts at byte zero.
        lame_set_write_id3tag_automatic(encoder, 0)
        guard lame_set_num_channels(encoder, 2) == 0,
              lame_set_in_samplerate(encoder, Int32(sampleRate)) == 0,
              lame_set_VBR(encoder, vbr_default) == 0,
              lame_set_VBR_q(encoder, 0) == 0,
              lame_set_bWriteVbrTag(encoder, 1) == 0,
              lame_init_params(encoder) == 0 else { throw Failure.encoder }

        try Data().write(to: output, options: .withoutOverwriting)
        var finished = false
        defer { if !finished { try? FileManager.default.removeItem(at: output) } }
        let file = try FileHandle(forWritingTo: output)
        defer { if !finished { try? file.close() } }

        var totalFrames = 0
        var lastUpdate = -1.0
        let chunk = 8192
        var pcm = [Int16](repeating: 0, count: chunk * 2)
        // Per lame.h, allow 1.25 bytes per sample plus 7200 for bit reservoir and tags.
        let capacity = chunk * 5 / 4 + 7200
        var bytes = [UInt8](repeating: 0, count: capacity)
        func write(_ count: Int32) throws {
            guard count >= 0 else { throw Failure.encoder }
            if count > 0 { try file.write(contentsOf: Data(bytes.prefix(Int(count)))) }
        }

        while let buffer = autoreleasepool(invoking: { source.copyNextSampleBuffer() }) {
            try Task.checkCancellation()
            let frames = CMSampleBufferGetNumSamples(buffer)
            guard frames > 0 else { continue }
            guard let block = CMSampleBufferGetDataBuffer(buffer),
                  CMBlockBufferGetDataLength(block) == frames * 4 else { throw Failure.source }
            for offset in stride(from: 0, to: frames, by: chunk) {
                let n = min(chunk, frames - offset)
                let status = pcm.withUnsafeMutableBytes { raw in
                    CMBlockBufferCopyDataBytes(block, atOffset: offset * 4,
                                               dataLength: n * 4, destination: raw.baseAddress!)
                }
                guard status == kCMBlockBufferNoErr else { throw Failure.source }
                let count = lame_encode_buffer_interleaved(encoder, &pcm, Int32(n), &bytes, Int32(capacity))
                try write(count)
                totalFrames += n
            }
            let ratio = duration.isFinite && duration > 0
                ? min(0.99, Double(totalFrames) / Double(sampleRate) / duration) : 0
            let now = ProcessInfo.processInfo.systemUptime
            if now - lastUpdate > 0.1 {
                guard progress(ratio) else { throw CancellationError() }
                lastUpdate = now
            }
        }
        guard reader.status == .completed, totalFrames > 0 else { throw Failure.source }
        let count = lame_encode_flush(encoder, &bytes, Int32(capacity))
        try write(count)
        let tag = lame_get_lametag_frame(encoder, &bytes, capacity)
        guard tag > 0, tag <= capacity else { throw Failure.encoder }
        try file.seek(toOffset: 0)
        try file.write(contentsOf: Data(bytes.prefix(tag)))
        try file.close()
        try Task.checkCancellation()
        guard progress(1) else { throw CancellationError() }
        finished = true
    }
}
