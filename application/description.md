---
title: Resonant Triads, for fluid and sine tones
subtitle: Aaron Demby Jones, 2026. Multimedia performance for one player, 3–4 minutes.
---

## How it works

**The fluid.** A 2D fluid in a square domain is simulated in real time using the method of de Witt, Lessig and Fiume (2012). The fluid's motion is decomposed into a sum of 64 eigenfunctions of the Laplacian. Each of these is a fixed pattern of swirling cells turning in alternate directions. Conceptually, these patterns are related to the standing patterns that sand reveals on a vibrating square Chladni plate. The fluid's state can be described by 64 numbers (one weight per pattern). Both the sound and the image are generated from these 64 numbers and nothing else.

**The sound.** Each pattern has an associated sine tone. If a pattern's eigenvalue is λ, the frequency of the sine tone of that pattern is proportional to √λ. Because the same pattern repeated *n* times across the square has eigenvalue *n*²λ, each family of patterns ends up landing on an exact harmonic series. (Note that the fluid does not vibrate at these pitches; they are simply assigned.) What actually happens is that the fluid decides which tones are active, how loud each one is, and how long it lasts. The overall level is set relative to the loudest recent moment.

**Playing.** The iPad displays one pad per pattern. Tapping the pad activates the pattern. Holding a finger keeps the pattern pushing. Releasing the pad lets a damper fall, similar to a piano key. A single pattern alone activates a single steady shape and sound. Two or more interact through coupling: the equations of fluid motion dictate that energy flows in groups of three from the patterns that were played into others that were not, and new sounds and images blossom. A touch of friction ends every sound, the higher ones sooner, like in a bell.

**The image.** The GPU draws the fluid from the same set of 64 weights each frame. We display bright nodal lines where the fluid is not rotating (analogous to the lines of sand on a Chladni plate). The hue of the cell is either warm or cool depending on whether the cell rotates clockwise or counterclockwise. The rest of the image is dye and about 250,000 particles carried by the flow. Everything is computed in real time.

## The performance

- **Length:** 3–4 minutes.
- **Performers:** 1, the artist, playing an iPad on a stand.
- **What the audience sees:** the fluid, projected large. The performer stands on one side of the screen, angled so the audience can see both the hands and the image.
- **What the audience hears:** sine tones, mono, through the venue's speakers. A lot of the sound is below 250 Hz, so full-range speakers or a subwoofer are ideal.
- The work fits into a shared program: it only needs one projector input and one audio input. It should be simple to change over quickly.

## Performers and technical crew

- **Performers:** 1.
- **Minimum technical crew:** 1 venue technician, for the projector and the sound check. 
- **Timing:** about 20 minutes to set up and sound check, 10 minutes to strike.

## Travel

**Minimum number of artists required to travel: 1** (the performer). No one else travels.
