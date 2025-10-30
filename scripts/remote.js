Hooks.on("init", function () {
  console.log("Remote Module initializing");
});

Hooks.on("ready", function () {
  console.log("Game ready");
  console.log(game.playlists.contents[0]);
  const socket = new WebSocket("ws://localhost:15151");

  // Connection opened
  socket.addEventListener("open", (event) => {
    socket.send("Hello Server!");
  });

  // Listen for messages
  socket.addEventListener("message", async (event) => {
    console.log("Message from server ", event.data);
    let command = JSON.parse(event.data);
    if (command.command === "pause_music") {
      let sounds = game.audio.playing.values();
      for (const sound of sounds) {
        sound.pause();
      }
    }
    if (command.command === "toggle_playlist") {
      let playlist = game.playlists.get(command.playlist);
      if (playlist.playing) {
        await playlist.stopAll();
      } else {
        await playlist.playAll();
      }
    }
    if (command.command === "play_next") {
      let playlist = game.playlists.contents[0];
      playlist.playNext(null, { "direction": 1 });
    }
    if (command.command === "play_prev") {
      let playlist = game.playlists.contents[0];
      playlist.playNext(null, { "direction": -1 });
    }
    if (command.command === "begin_combat") {
      let selected_tokens = canvas.tokens.placeables.filter((t) =>
        t.controlled
      );
      for (const token of selected_tokens) {
        await token.document.toggleCombatant();
      }
      if (game.combat) {
        await game.combat.startCombat();
        await ui.combat.renderPopout();
      }
    }
    if (command.command === "end_combat") {
      if (game.combat) {
        await game.combat.endCombat();
      }
      let popout = ui.combat.popout;
      if (popout) {
        popout.close();
      }
    }
  });
});
