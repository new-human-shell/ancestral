package org.rootenterprise.ancestral;

import android.speech.tts.TextToSpeech;
import android.speech.tts.Voice;
import java.util.ArrayList;

// Android engines often expose only one local voice or omit voice gender.
// Keep profiles distinct even on those devices, in the same order as ABC House.
enum LuTubeFamilyVoice {
    abcMei(1.06f, .90f, "female", 0),
    abcJason(.87f, .92f, "male", 0),
    abcRamya(.98f, .96f, "female", 1),
    abcMark(.81f, .82f, "male", 1),
    abcLuna(1.24f, .99f, "female", 2),
    abcSusie(.95f, .83f, "female", 3),
    abcSolomon(1.15f, .86f, null, 0);

    final float pitch, rate;
    final java.util.regex.Pattern label;
    final int index;

    LuTubeFamilyVoice(float pitch, float rate, String gender, int index) {
        this.pitch = pitch;
        this.rate = rate;
        this.label = gender == null ? null
                : java.util.regex.Pattern.compile("(?i)(?:^|[^a-z])" + gender + "(?:[^a-z]|$)");
        this.index = index;
    }

    static LuTubeFamilyVoice forTag(String tag) {
        for (LuTubeFamilyVoice profile : values()) if (profile.name().equals(tag)) return profile;
        return null;
    }

    boolean select(TextToSpeech engine) {
        java.util.Set<Voice> voices = engine.getVoices();
        if (voices == null) return false;
        ArrayList<Voice> local = new ArrayList<>();
        for (Voice v : voices) {
            if (v == null || v.getLocale() == null || !"en".equals(v.getLocale().getLanguage())
                    || v.isNetworkConnectionRequired() || (v.getFeatures() != null
                    && v.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED))) continue;
            local.add(v);
        }
        // getVoices() returns an unordered set. Keep assignments stable across launches.
        java.util.Collections.sort(local, (a, b) -> {
            int d = Boolean.compare("US".equals(b.getLocale().getCountry()), "US".equals(a.getLocale().getCountry()));
            if (d == 0) d = Integer.compare(b.getQuality(), a.getQuality());
            return d == 0 ? a.getName().compareTo(b.getName()) : d;
        });
        if (label != null) {
            ArrayList<Voice> matches = new ArrayList<>();
            for (Voice v : local) if (label.matcher(v.getName()).find()) matches.add(v);
            if (tryVoices(engine, matches, index)) return true;
        }
        return tryVoices(engine, local, ordinal());
    }

    private boolean tryVoices(TextToSpeech engine, ArrayList<Voice> voices, int start) {
        for (int i = 0; i < voices.size(); i++) {
            Voice v = voices.get((start + i) % voices.size());
            if (engine.setVoice(v) == TextToSpeech.SUCCESS) return true;
        }
        return false;
    }
}
