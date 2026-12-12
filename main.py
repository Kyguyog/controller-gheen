def my_function():
    global clawopen
    if clawopen == 0:
        radio.send_value("claw", 180)
        clawopen = 1
    else:
        radio.send_value("claw", 60)
        clawopen = 0
    vibrate(100, 1)
joystickbit.on_button_event(joystickbit.JoystickBitPin.P14,
    joystickbit.ButtonType.DOWN,
    my_function)

def ledSmile(power: bool):
    if power:
        basic.show_leds("""
            . # . # .
            . . . . .
            # . . . #
            # . . . #
            . # # # .
            """)
    else:
        basic.show_leds("""
            . . . . .
            . . . . .
            . . . . .
            . . . . .
            . . . . .
            """)

def on_button_pressed_a():
    radio.send_string("reset")
    basic.pause(50)
    control.reset()
input.on_button_pressed(Button.A, on_button_pressed_a)

def on_logo_touched():
    ledSmile(True)
    vibrate(100, 6)
    music.play(music.string_playable("G B A G C5 B A B ", 120),
        music.PlaybackMode.UNTIL_DONE)
    ledSmile(False)
input.on_logo_event(TouchButtonEvent.TOUCHED, on_logo_touched)

def vibrate(ms: number, _2: number):
    for index in range(_2):
        pins.digital_write_pin(DigitalPin.P16, 0)
        basic.pause(ms / 2)
        pins.digital_write_pin(DigitalPin.P16, 1)
        basic.pause(ms / 2)
    return

def my_function2():
    global currentServo
    if currentServo == 0:
        currentServo = 1
    else:
        currentServo = 0
    vibrate(200, 2)
joystickbit.on_button_event(joystickbit.JoystickBitPin.P13,
    joystickbit.ButtonType.DOWN,
    my_function2)

currentServo = 0
clawopen = 0
joystickbit.init_joystick_bit()
music.set_volume(120)
radio.set_group(40)
basic.pause(100)
radio.send_value("L&R", 90)
radio.send_value("claw", 60)
clawopen = 0

def on_forever():
    radio.send_value("L&R",
        Math.map(pins.analog_read_pin(AnalogReadWritePin.P1), 0, 1023, 0, 180))
    if convert_to_text(currentServo) == "0":
        radio.send_value("U&D1",
            Math.map(pins.analog_read_pin(AnalogReadWritePin.P2), 0, 1023, 120, 0))
    else:
        radio.send_value("U&D2",
            Math.map(pins.analog_read_pin(AnalogReadWritePin.P2),
                0,
                1023,
                60,
                180))
basic.forever(on_forever)
