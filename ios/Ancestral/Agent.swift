import Foundation
import UIKit

/// Plan packets match the farm and Workshop bridges used on the other platforms.
/// The API credential stays in Keychain. Manual handoff only opens ChatGPT on an explicit tap.
@MainActor
final class Agent {
    private let api = URL(string:"https://api.openai.com/v1/")!
    private let modelPreference = "ancestral-ios-model"
    private let modePreference = "ancestral-ios-agent"
    private var generation = 0
    private var directPlan: PlanBridge?
    private var choosing = false
    private var authorizing = false
    private var mode: String { UserDefaults.standard.string(forKey:modePreference) ?? "" }
    private var model: String { UserDefaults.standard.string(forKey:modelPreference) ?? "gpt-5-mini" }
    private var label: String { mode == "handoff" ? "ChatGPT handoff" : "OpenAI API" }

    private func packet(_ type: String, _ input: [String:Any]) -> [String:Any] {
        let ready = mode == "handoff" || (mode == "api" && (try? Secrets.get("agent-key")) != nil)
        var result: [String:Any] = ["type":type,"accounts":ready ? [["email":label,"signedIn":true,"connected":true]] : [],
                                    "selected":ready ? 0 : -1,"manual":mode == "handoff",
                                    "label":ready ? label : "ChatGPT or OpenAI API",
                                    "textModels":ready ? [["slug":mode == "handoff" ? "chatgpt-handoff" : model,
                                                          "display":mode == "handoff" ? "ChatGPT handoff" : model]] : []]
        result["requestId"] = input["requestId"]
        return result
    }

    func perform(_ op: String, _ data: [String:Any], host: HomesteadViewController) async -> [String:Any] {
        if op == "cancel" || op == "signOut" { generation += 1 }
        let ticket = generation
        if directPlan == nil { directPlan = PlanBridge(presenter: host) }
        guard let plan = directPlan else { return packet(op,data) }
        if op == "cancel" || op == "signOut" { plan.cancel() }
        let login = op == "login" || op == "voiceLogin"
        if mode == "plan" && !login { return await plan.perform(op,data) }
        do {
            var answer: String?
            switch op {
            case "voiceAccount","status","textModels","select","cancel":
                break
            case "voiceLogin","login":
                guard !choosing && !authorizing else { throw HomesteadError("Finish the current sign-in first.") }
                choosing = true
                let choice: String
                do { choice = try await host.chooseAgent() } catch { choosing = false; throw error }
                choosing = false
                guard ticket == generation else { throw HomesteadError("Connection canceled.") }
                switch choice {
                case "plan":
                    authorizing = true
                    defer { authorizing = false }
                    await host.finishChoosingAgent()
                    var request = data
                    if mode != "plan" {
                        let saved = await plan.perform("status",[:])
                        // A different backend's synthetic row zero does not select a plan account.
                        request["index"] = saved["selected"] as? Int ?? -1
                        request["consent"] = false
                    }
                    let result = await plan.perform(op,request)
                    guard ticket == generation else { throw HomesteadError("Connection canceled.") }
                    if let failure = result["message"] as? String, !mode.isEmpty && mode != "plan" {
                        throw HomesteadError(failure)
                    }
                    if result["message"] == nil || (result["selected"] as? Int ?? -1) >= 0 {
                        generation += 1
                        UserDefaults.standard.set("plan", forKey:modePreference)
                    }
                    return result
                case "handoff":
                    plan.cancel()
                    generation += 1
                    UserDefaults.standard.set("handoff",forKey:modePreference)
                default:
                    let (key,requestedModel) = try await host.askAPIKey(model:model)
                    guard requestedModel.range(of:#"^[A-Za-z0-9_.:-]{1,120}$"#,options:.regularExpression) != nil else {
                        throw HomesteadError("Enter a model ID for your API project.")
                    }
                    let available = try await HomesteadTransport.shared.json(api.appendingPathComponent("models/"+requestedModel),
                                                                             token:key,method:"GET")
                    guard available["id"] as? String == requestedModel else { throw HomesteadError("This key cannot use that model.") }
                    guard ticket == generation else { throw HomesteadError("Canceled.") }
                    plan.cancel()
                    try Secrets.set("agent-key",key)
                    UserDefaults.standard.set(requestedModel,forKey:modelPreference)
                    UserDefaults.standard.set("api",forKey:modePreference)
                    generation += 1
                }
            case "signOut":
                try Secrets.remove("agent-key")
                UserDefaults.standard.removeObject(forKey:modePreference)
            case "usage":
                if mode == "api" { await UIApplication.shared.open(URL(string:"https://platform.openai.com/usage")!) }
                else { await UIApplication.shared.open(URL(string:"https://chatgpt.com/")!) }
            case "generateVoice","extend","checkPlan":
                guard mode == "handoff" || mode == "api" else { throw HomesteadError("Connect an agent first.") }
                if op == "generateVoice", ((data["account"] as? Int) != 0 || (data["email"] as? String) != label) {
                    throw HomesteadError("Your agent changed. Reopen the conversation and try again.")
                }
                let code = "ANCESTRAL-" + UUID().uuidString.prefix(8)
                let instruction = op == "checkPlan" ? "Echo the user’s code exactly." : data["instructions"] as? String ?? ""
                let input = op == "checkPlan" ? String(code) : data["input"] as? String ?? ""
                guard !instruction.isEmpty, !input.isEmpty, instruction.utf8.count <= 100000,
                      op == "generateVoice" || input.utf8.count <= 160000
                else { throw HomesteadError("The request is empty or too large.") }
                var response: [String:Any] = [:]
                let text: String
                if mode == "handoff" {
                    text = try await host.handoff(instructions:instruction,input:input)
                } else {
                    guard let key = try Secrets.get("agent-key") else { throw HomesteadError("Reconnect your API key.") }
                    response = try await HomesteadTransport.shared.json(api.appendingPathComponent("responses"),token:key,body:[
                        "model":model, "store":false, "instructions":instruction, "input":input
                    ],timeout:110)
                    guard response["status"] as? String == "completed" else { throw HomesteadError("The model did not finish its reply.") }
                    let output = response["output"] as? [[String:Any]] ?? []
                    text = output.filter { $0["type"] as? String == "message" }
                        .flatMap { $0["content"] as? [[String:Any]] ?? [] }
                        .filter { $0["type"] as? String == "output_text" }.compactMap { $0["text"] as? String }.joined(separator:"\n")
                }
                guard ticket == generation else { throw HomesteadError("The connection changed during this request.") }
                guard !text.isEmpty, text.utf8.count <= 180000 else { throw HomesteadError("The agent returned an empty or oversized reply.") }
                if op == "checkPlan" {
                    guard text.trimmingCharacters(in:.whitespacesAndNewlines) == code else { throw HomesteadError("The reply did not match the test code.") }
                    var receipt = response["usage"] as? [String:Any] ?? [:]
                    receipt["model"] = mode == "handoff" ? "chatgpt-handoff" : model
                    receipt["completedAt"] = Int(Date().timeIntervalSince1970 * 1000)
                    receipt["matched"] = true
                    receipt["requestId"] = response["id"]
                    answer = String(decoding:try JSONSerialization.data(withJSONObject:receipt),as:UTF8.self)
                } else { answer = text }
            default:
                throw HomesteadError("This agent command is unavailable on iOS.")
            }
            var result = packet(op,data)
            result["result"] = answer
            return result
        } catch {
            var result = mode == "plan" ? await plan.perform("status",data) : packet(op,data)
            result["type"] = op
            result["message"] = error.localizedDescription
            return result
        }
    }
}
