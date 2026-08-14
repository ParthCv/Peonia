// peonia_sketch.js — standalone sketch (no portfolio mode)

function setup() {
    createCanvas(windowWidth, windowHeight)
    frameRate(60)
    rendering_buffer = createGraphics(buffer_width, buffer_height)
    final_buffer     = createGraphics(buffer_width, buffer_height)
    rendering_buffer.canvas.getContext('2d', { willReadFrequently: true })

    // notify peonia.js that p5 is ready
    if (window._on_sketch_ready) window._on_sketch_ready()
}

function draw() {
    if (!window.live_config) return
    background(canvas_bg_color[0], canvas_bg_color[1], canvas_bg_color[2])
    draw_flower(window.live_config)
    render_buffer()
    post_process()
}

function mousePressed() {
    // ignore clicks on the panel
    if (event && event.target && event.target.closest('#panel, #panel-toggle, #reset-btn')) return
    dragging = true
    last_mouseX = mouseX
    last_mouseY = mouseY
}

function mouseReleased() {
    dragging = false
}

function mouseDragged() {
    if (!dragging) return;
    const dx = (mouseX - last_mouseX) * 0.012;
    const dy = (mouseY - last_mouseY) * 0.012;
    rotY += dx;
    rotX += dy;
    // keep auto in sync so rotation continues from here after release
    auto_rotY = rotY;
    auto_rotX = rotX;
    last_mouseX = mouseX;
    last_mouseY = mouseY;
}

function windowResized() {
    resizeCanvas(windowWidth, windowHeight)
}
