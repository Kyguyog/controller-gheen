function modeLED (num: number) {
    if (num == 0) {
        basic.showLeds(`
            . # . # .
            # . # . #
            # . # . #
            # . # . #
            # . # . #
            `)
    } else if (num == 1) {
        basic.showLeds(`
            . . # # .
            . # . . .
            . . # . .
            . . . # .
            . # # . .
            `)
    } else if (num == 2) {
        basic.showLeds(`
            . . # # #
            # . # . #
            # . # # .
            # . # . #
            # # . . .
            `)
    } else if (num == -1) {
        basic.showLeds(`
            . . # . .
            . # . # .
            . # # # .
            . # # # .
            . # # # .
            `)
    }
}
joystickbit.onButtonEvent(joystickbit.JoystickBitPin.P14, joystickbit.ButtonType.down, function () {
    if (flashstorage.get("lock") != "1;") {
        if (clawopen == 0) {
            radio.sendValue("claw", 180)
            clawopen = 1
        } else {
            radio.sendValue("claw", 60)
            clawopen = 0
        }
        vibrate(100, 1)
    }
})
function ledSmile (power: boolean) {
    if (power) {
        basic.showLeds(`
            . # . # .
            . . . . .
            # . . . #
            # . . . #
            . # # # .
            `)
    } else {
        basic.clearScreen()
    }
}
input.onButtonPressed(Button.A, function () {
    radio.sendString("reset")
    basic.pause(50)
    control.reset()
})
input.onLogoEvent(TouchButtonEvent.Touched, function () {
    ledSmile(true)
    vibrate(100, 6)
    music.play(music.stringPlayable("G B A G C5 B A B ", 120), music.PlaybackMode.UntilDone)
    ledSmile(false)
})
function vibrate (ms: number, _2: number) {
    for (let index = 0; index < _2; index++) {
        pins.digitalWritePin(DigitalPin.P16, 0)
        basic.pause(ms / 2)
        pins.digitalWritePin(DigitalPin.P16, 1)
        basic.pause(ms / 2)
    }
    return
}
joystickbit.onButtonEvent(joystickbit.JoystickBitPin.P13, joystickbit.ButtonType.down, function () {
    dHoldStart = input.runningTime()
    while (joystickbit.getButton(joystickbit.JoystickBitPin.P13)) {
        led.toggle(4, 0)
        dHeldTime = input.runningTime() - dHoldStart
    }
    led.unplot(4, 0)
    if (dHeldTime >= 500) {
        vibrate(50, 10)
        if (currentServo == -1) {
            flashstorage.put("lock", "0")
            servoChanged = 0
            currentServo = 0
            modeLED(0)
        } else {
            flashstorage.put("lock", "1")
            servoChanged = 1
            currentServo = -1
            modeLED(-1)
        }
    } else {
        vibrate(200, 2)
        if (currentServo == 0) {
            servoChanged = 1
            currentServo = 1
            modeLED(1)
        } else if (currentServo == 1) {
            servoChanged = 1
            currentServo = 2
            modeLED(2)
        } else if (currentServo == 2) {
            servoChanged = 1
            currentServo = 0
            modeLED(0)
        }
    }
})
let LR = 0
let UD2 = 0
let UD1 = 0
let servoChanged = 0
let dHoldStart = 0
let currentServo = 0
let dHeldTime = 0
let clawopen = 0
joystickbit.initJoystickBit()
music.setVolume(120)
radio.setGroup(40)
basic.pause(100)
radio.sendValue("claw", 60)
clawopen = 0
dHeldTime = 0
if (flashstorage.get("lock") == "1;") {
    currentServo = -1
    modeLED(-1)
} else {
    currentServo = 0
    modeLED(0)
}
serial.writeLine(flashstorage.get("lock"))
basic.forever(function () {
    if (servoChanged == 1) {
        pauseUntil(() => pins.analogReadPin(AnalogReadWritePin.P1) <= 530 && pins.analogReadPin(AnalogReadWritePin.P1) >= 500 && (pins.analogReadPin(AnalogReadWritePin.P2) <= 530 && pins.analogReadPin(AnalogReadWritePin.P2) >= 500))
        servoChanged = 0
    }
    if (convertToText(currentServo) == "0") {
        UD1 = Math.map(pins.analogReadPin(AnalogReadWritePin.P2), 0, 1023, 120, 0)
        radio.sendValue("U&D1", UD1)
    } else if (convertToText(currentServo) == "1") {
        UD2 = Math.map(pins.analogReadPin(AnalogReadWritePin.P2), 0, 1023, 60, 180)
        radio.sendValue("U&D2", UD2)
    } else if (convertToText(currentServo) == "2") {
        LR = Math.map(pins.analogReadPin(AnalogReadWritePin.P1), 0, 1023, 0, 180)
        radio.sendValue("L&R", LR)
    }
})
