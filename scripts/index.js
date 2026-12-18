import { Text } from "./text.js"

const screen = document.getElementById("screen")
const mainCtx = screen.getContext('2d')

let isImageLoaded = false
const image = new Image()
image.src = "../assets/image.png"

let xOffset = 0
const pixelSize = 13

function resize() {
    screen.width = window.innerWidth
    screen.height = window.innerHeight
    if (isImageLoaded) adjustOffset()
}
document.addEventListener('DOMContentLoaded', () => {
    resize()
    window.addEventListener('resize', resize)
})

function normalizeColor(color) {
    return color / 255
}

function sRGBtoLin(colorChannel) {
    if (colorChannel <= 0.04045) {
        return colorChannel / 12.92;
    } else {
        return Math.pow(((colorChannel + 0.055) / 1.055), 2.4);
    }
}

function calculateLightness(r, g, b) {
    let vR = normalizeColor(r)
    let vG = normalizeColor(g)
    let vB = normalizeColor(b)
    return YtoLstar(0.2126 * sRGBtoLin(vR) + 0.7152 * sRGBtoLin(vG) + 0.0722 * sRGBtoLin(vB)) / 100
}

function YtoLstar(Y) {
    if (Y <= (216 / 24389)) {
        return Y * (24389 / 27);
    } else {
        return Math.pow(Y, (1 / 3)) * 116 - 16;
    }
}

image.onload = () => {
    isImageLoaded = true
    let width = image.width
    let height = image.height

    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')

    canvas.width = width
    canvas.height = height

    ctx.drawImage(image, 0, 0, width, height)

    let pixels = []
    const data = ctx.getImageData(0, 0, width, height, { colorSpace: "srgb" }).data

    for (let i = 0; i < data.length; i += 4) {
        pixels.push(Math.floor((1 - calculateLightness(data[i], data[i + 1], data[i + 2])) * 255).toString(16).padStart(2, '0'))
    }
    mainCtx.font = pixelSize + "px CourierNew"
    adjustOffset()
    drawTextImage(pixels, width)
}

function adjustOffset() {
    xOffset = screen.width / 2 - image.width * pixelSize / 2
}

const baseDelay = 8
function drawTextImage(alphaInfo, width, startIndex = 0, delay = baseDelay) {
    mainCtx.clearRect(0, 0, screen.width, screen.height)
    for (let i = 0; i < alphaInfo.length; i++) {

        let x = (i % width) * pixelSize + xOffset
        let y = Math.floor(i / width) * pixelSize

        let textInd = (i + startIndex) % Text.length

        drawLetter(x, y, Text[textInd], '#34b11b', alphaInfo[i])
    }
    let newStartIndex = delay > 0 ? startIndex : startIndex < Text.length ? startIndex + 1 : 0

    delay = delay > 0 ? (delay - 1) : baseDelay
    requestAnimationFrame(() => drawTextImage(alphaInfo, width, newStartIndex, delay))
}

function drawLetter(x, y, letter, color, alpha = 1) {
    mainCtx.fillStyle = color + alpha
    mainCtx.fillText(letter, x, y);
}