# Shared mountain and sky colour

The original mountain and sky source assets are unchanged. `LandscapeToneDefinitions` supplies separate static sRGB curves for mountain pigment, soft clouds and the existing fresh-blue sky. The current mountain response keeps stronger blue/blue-green variation instead of lifting red most strongly towards neutral grey. Black and white remain anchored; no grey floor or uniform blue overlay is added.

The definitions live outside `.scene-content`, so cloned scenes share stable filter IDs. My Works retains the original source rectangle and camera geometry, and renders its exact decoded pixels inside a lossless wider panorama. Its mountain surface uses the same colour response as the homepage. Existing underground paint filters and warm practical light sources are unchanged.

CSS properties remain the shared tonal controls. The About Me peel captures those current colours once, rather than using an independent older dark palette. Room content, architecture and navigation are unchanged.

See [MOUNTAIN-REPAIR.md](MOUNTAIN-REPAIR.md) for the panoramic asset provenance, exact generation prompt, scroll repair and motion approach.
