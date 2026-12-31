package org.rootenterprise.ancestral;

import android.os.Handler;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import android.webkit.WebView;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Pattern;
import org.json.JSONArray;
import org.json.JSONObject;

/** Local read-aloud for a single answer. Live mic and barge-in belong to Wobot's
 * session. Never open a mic or send an answer to a network voice here. */
final class WobotReader extends UtteranceProgressListener {
    static final String EMPTY = "{\"voices\":[],\"interruptible\":false}";
    private static final String UNAVAILABLE = "Check that an offline voice is installed in Android settings.";
    private static final Pattern NATURAL = Pattern.compile("natural|neural|enhanced|premium|studio", Pattern.CASE_INSENSITIVE);
    private final WebView web;
    private final Handler main = new Handler(Looper.getMainLooper());
    private final ArrayList<Voice> installed = new ArrayList<>();
    private volatile String catalog = EMPTY;
    private TextToSpeech engine;
    private boolean loaded, closed;
    private String request, remaining, choice;
    private int utterance;

    WobotReader(WebView web) {
        this.web = web;
        // The initialization callback can run before the constructor returns.
        try {
            engine = new TextToSpeech(web.getContext().getApplicationContext(), status -> main.post(() -> init(status)));
        } catch (RuntimeException unavailable) { loaded = true; }
    }

    String voices() { return catalog; }

    private void init(int status) {
        if (closed) return;
        loaded = true;
        if (status == TextToSpeech.SUCCESS) {
            try {
                engine.setOnUtteranceProgressListener(this);
                Voice original = engine.getVoice();
                Locale target = original == null ? Locale.getDefault() : original.getLocale();
                Set<Voice> voices = engine.getVoices();
                if (voices != null) for (Voice voice : voices) {
                    if (!voice.isNetworkConnectionRequired() && (voice.getFeatures() == null
                            || !voice.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)))
                        installed.add(voice);
                }
                // Match Wobot's preference for local, high-quality natural voices.
                // Other languages remain selectable for multilingual answers.
                Collections.sort(installed, (a,b) -> {
                    int d = Integer.compare(match(b,target),match(a,target));
                    if (d == 0) d = Integer.compare(b.getQuality(),a.getQuality());
                    if (d == 0) d = Boolean.compare(natural(b),natural(a));
                    if (d == 0) d = Boolean.compare(b.equals(original),a.equals(original));
                    if (d == 0) d = Integer.compare(a.getLatency(),b.getLatency());
                    return d == 0 ? a.getName().compareTo(b.getName()) : d;
                });
                JSONArray entries = new JSONArray();
                for (Voice v : installed) entries.put(new JSONObject().put("id",v.getName())
                        .put("name",v.getName()).put("lang",v.getLocale().toLanguageTag()));
                catalog = new JSONObject().put("voices",entries).put("interruptible",false).toString();
                if (LocalAssets.HOME.equals(web.getUrl()))
                    web.evaluateJavascript("window.dispatchEvent(new Event('wobot-voices'))",null);
            } catch (Exception unavailable) { installed.clear(); }
        }
        if (request != null) begin();
    }

    private static boolean natural(Voice voice) { return NATURAL.matcher(voice.getName()).find(); }
    private static int match(Voice voice,Locale target) {
        Locale locale = voice.getLocale();
        if (!target.getLanguage().equals(locale.getLanguage())) return 0;
        return target.getCountry().equals(locale.getCountry()) ? 2 : 1;
    }

    private void report(boolean speaking,String warning) {
        if (!LocalAssets.HOME.equals(web.getUrl())) return;
        String id = JSONObject.quote(request).replace("\u2028","\\u2028").replace("\u2029","\\u2029");
        web.evaluateJavascript("window.dispatchEvent(new CustomEvent('wobot-speech',{detail:{id:" +
                id + ",speaking:" + speaking + ",warning:" + JSONObject.quote(warning) + "}}))",null);
    }

    void read(String id,String text,String voice) {
        if (request != null) stop(request);
        request = id;
        choice = voice;
        remaining = text.trim();
        report(true,"");
        if (loaded) begin();
    }

    private boolean select(Voice voice) {
        try { return engine.setVoice(voice) == TextToSpeech.SUCCESS; }
        catch (RuntimeException failed) { return false; }
    }

    private void begin() {
        for (Voice v : installed) if (v.getName().equals(choice) && select(v)) { speak(); return; }
        for (Voice v : installed) if (select(v)) { speak(); return; }
        finish(UNAVAILABLE);
    }

    private void speak() {
        if (remaining.isEmpty()) { finish(""); return; }
        int end = TextToSpeech.getMaxSpeechInputLength();
        if (remaining.length() <= end) end = remaining.length();
        else {
            int space = remaining.lastIndexOf(' ',end);
            if (space > end / 2) end = space;
            if (Character.isHighSurrogate(remaining.charAt(end-1))) --end;
        }
        String line = remaining.substring(0,end);
        remaining = remaining.substring(end).trim();
        try {
            if (engine.speak(line,TextToSpeech.QUEUE_FLUSH,null,Integer.toString(++utterance)) == TextToSpeech.SUCCESS)
                return;
        } catch (RuntimeException unavailable) {}
        finish(UNAVAILABLE);
    }

    private void finish(String warning) {
        report(false,warning);
        request = remaining = choice = null;
    }

    void stop(String id) {
        if (request == null || !request.equals(id)) return;
        finish("");
        if (engine != null) try { engine.stop(); } catch (RuntimeException ignored) {}
    }

    void close() {
        closed = true;
        stop(request);
        if (engine != null) try { engine.shutdown(); } catch (RuntimeException ignored) {}
    }

    private void completed(String id,boolean success) {
        main.post(() -> {
            if (closed || request == null || !Integer.toString(utterance).equals(id)) return;
            if (success) speak();
            else finish(UNAVAILABLE);
        });
    }

    @Override public void onStart(String id) {}
    @Override public void onDone(String id) { completed(id,true); }
    @Override public void onError(String id) { completed(id,false); }
    @Override public void onStop(String id,boolean interrupted) { completed(id,false); }
}
