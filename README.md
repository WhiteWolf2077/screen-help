# Screen help

Try it with two devices, or two windows: https://whitewolf2077.github.io/screen-help/

A first version of a page where one person helps another with their computer. The person who needs help gets a six-digit number and reads it out. The helper types it in, and nothing happens until the other side presses Yes. Then both can talk, and the helper sees the screen.

There is nothing to install and no account. The helper can look but not click, because a browser doesn't allow more. For somebody who might be talking to a scammer, that's a good thing.

- `index.html` is the whole app. Voice and screen go straight from one browser to the other (WebRTC). [PeerJS](https://peerjs.com) and its free public server only introduce the two to each other.
- `npm i playwright-core`, then `node test.mjs` plays a whole call with two browsers: wrong number, second caller, consent, voice both ways, screen, stop.
- The letters are Atkinson Hyperlegible, drawn for people with poor eyesight.

What's missing for real use:

- A relay server (TURN). Without one, some office and mobile networks won't connect.
- Accounts for helpers, a check of who they are, and a record of who helped whom.
- Taking control of the mouse. That needs a Windows app, and it's the part scammers want, so it should come last.
- Sharing the screen from a phone. Browsers there can't do it, so the page offers the camera.

I built it with Claude Code.
