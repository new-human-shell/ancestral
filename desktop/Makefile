CC ?= cc
PKG_CONFIG ?= pkg-config
CPPFLAGS += $(shell $(PKG_CONFIG) --cflags libcurl)
CFLAGS ?= -O2 -g
CFLAGS += -std=gnu11 -Wall -Wextra
LDLIBS += $(shell $(PKG_CONFIG) --libs libcurl) -lm -l:libglib-2.0.so.0
SOURCES = main.c farm.c farm-life.c farm-motion.c walker.c pets.c farm-voice.c farm-art.c housing.c terminal.c store.c discovery.c family.c portrait.c ideas.c mail.c service.c tools.c workshop-view.c changes.c vendor/cJSON.c
OBJECTS = $(SOURCES:.c=.o)

all: ancestral

ancestral: $(OBJECTS)
	$(CC) $(LDFLAGS) -o $@ $^ $(LDLIBS)

$(OBJECTS): ancestral.h vendor/cJSON.h
main.o family.o ideas.o mail.o workshop-view.o: ui.h
main.o: art.h
main.o farm.o farm-life.o farm-motion.o walker.o pets.o farm-voice.o farm-art.o housing.o portrait.o mail.o: farm.h ui.h
ASSETS = ../app/src/main/assets
main.o service.o: build/version.h
farm-life.o: build/world.h
build/version.h: assets/build-world.py $(ASSETS)/ancestral-checkpoint.json
build/world.h: assets/build-world.py $(addprefix $(ASSETS)/,farm-yard.js farm-day-worth-text.js farm-on-time-text.js)
build/world.h build/version.h:
	mkdir -p $(@D)
	python3 assets/build-world.py $@
build/portrait-layers.h build/styles.h &: assets/generate-portraits.cjs $(ASSETS)/avatar.js $(ASSETS)/farm-age.js
	node assets/generate-portraits.cjs
farm-voice.o: assets/farm-dialogue.h
assets/farm-dialogue.h: ../tools/build-dialogue.py ../app/src/main/assets/farm-lines.js ../app/src/main/assets/farm-voice-spec.js
	python3 ../tools/build-dialogue.py $@
family.o changes.o: build/styles.h
family.o: assets/palettes.h
portrait.o: build/portrait-layers.h
pets.o: assets/farm-pets.h
assets/farm-pets.h: ../tools/paint-pets.py
	python3 ../tools/paint-pets.py --c-header $@

clean:
	$(RM) ancestral $(OBJECTS) tests/changes-test tests/walk-test build/portrait-layers.h build/styles.h build/version.h build/world.h assets/farm-dialogue.h assets/farm-pets.h

.PHONY: all clean

tests/changes-test: tests/changes.c store.c discovery.c changes.c vendor/cJSON.c ancestral.h build/styles.h
	$(CC) $(CPPFLAGS) $(CFLAGS) -ffunction-sections -Wl,--gc-sections -o $@ tests/changes.c store.c discovery.c changes.c vendor/cJSON.c -lm -l:libglib-2.0.so.0

tests/walk-test: tests/walk.c farm-motion.c farm-art.c walker.c pets.c portrait.c store.c vendor/cJSON.c farm.h assets/farm-pets.h build/portrait-layers.h
	$(CC) $(CPPFLAGS) $(CFLAGS) -ffunction-sections -fdata-sections -Wl,--gc-sections -o $@ $(filter %.c,$^) -lm -l:libglib-2.0.so.0

check: ancestral tests/changes-test tests/walk-test
	./tests/changes-test
	./tests/walk-test
	python3 tests/terminal.py
	python3 tests/console.py
	python3 tests/world.py
	python3 tests/workshop.py
	python3 tests/farm.py
	python3 tests/voice.py

.PHONY: check
