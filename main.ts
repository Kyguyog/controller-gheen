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
    } else if (num == 3) {
        basic.showLeds(`
            . . # # .
            . # . . .
            . # . . .
            . # . . .
            . . # # .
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
        } else if (false) {
            servoChanged = 1
            currentServo = 3
            modeLED(3)
        } else if (currentServo == 2) {
            servoChanged = 1
            currentServo = 0
            modeLED(0)
        }
    }
})
let rawY = 0
let rawX = 0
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
let xPos1 = 90
let yPosM = 30
let yPosS = 120
let yPosC = 180
basic.forever(function () {
    if (pins.analogReadPin(AnalogReadWritePin.P1) <= 470 || pins.analogReadPin(AnalogReadWritePin.P1) >= 550) {
        rawX = pins.analogReadPin(AnalogReadWritePin.P1)
    } else {
        rawX = -1
    }
    if (pins.analogReadPin(AnalogReadWritePin.P2) <= 470 || pins.analogReadPin(AnalogReadWritePin.P2) >= 550) {
        rawY = pins.analogReadPin(AnalogReadWritePin.P2)
    } else {
        rawY = -1
    }
    radio.sendValue("U&D1", yPosM)
    radio.sendValue("U&D2", yPosS)
    radio.sendValue("L&R", xPos1)
    radio.sendValue("clawPos", yPosC)
    if (rawX != -1) {
        if (currentServo == 2) {
            xPos1 += Math.map(rawX, 0, 1023, -3, 3)
        }
    }
    if (rawY != -1) {
        if (currentServo == 0) {
            yPosM += Math.map(rawY, 0, 1023, -3, 3) * -1
        } else if (currentServo == 1) {
            yPosS += Math.map(rawY, 0, 1023, -3, 3)
        } else if (currentServo == 3) {
            yPosC += Math.map(rawY, 0, 1023, -3, 3)
        }
    }
    xPos1 = Math.constrain(xPos1, 0, 180)
    yPosM = Math.constrain(yPosM, 0, 180)
    yPosS = Math.constrain(yPosS, 0, 180)
    yPosC = Math.constrain(yPosC, 0, 180)
    basic.pause(40)
})
