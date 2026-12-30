-- Copy the lines you want into ~/.config/hypr/bindings.lua.
-- Change the chords if your keymap already uses them.
o.bind("SUPER + ALT + O", "Open RVNX", "rvnx")
o.bind("SUPER + ALT + ESCAPE", "Stop RVNX", "rvnx --stop")

hl.window_rule({
    name = "rvnx-bar",
    match = { title = "^RVNX$" },
    float = true,
    pin = true,
    move = { "monitor_w * 0.5 - window_w * 0.5", 40 },
})
hl.window_rule({
    name = "rvnx-annotations",
    match = { title = "^RVNX Overlay$" },
    float = true,
    no_focus = true,
    no_initial_focus = true,
    move = { 0, 0 },
    size = { "monitor_w", "monitor_h" },
})
-- They have a round edge of their own, and blur would cover the whole screen.
hl.window_rule({
    name = "rvnx-plain",
    match = { title = "^RVNX( Overlay)?$" },
    border_size = 0,
    no_shadow = true,
    no_blur = true,
})
