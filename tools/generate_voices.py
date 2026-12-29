#!/usr/bin/env python3
"""Generate all Level 1 Mandarin Chinese voice clips via Gemini TTS API."""

import argparse
import base64
import json
import math
import os
import re
import struct
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import wave

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_DIR = os.path.dirname(SCRIPT_DIR)
DEFAULT_AUDIO_DIR = os.path.join(PROJECT_DIR, "audio")
DEFAULT_KEY_FILE = os.path.expanduser("~/.gemini_tts_key")

CANDIDATE_ENDPOINTS = [
    (
        "generativelanguage/gemini-2.5-flash-preview-tts",
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent",
        "header",
    ),
    (
        "aiplatform-v1beta1/gemini-2.5-flash-preview-tts",
        "https://aiplatform.googleapis.com/v1beta1/publishers/google/models/gemini-2.5-flash-preview-tts:generateContent",
        "query",
    ),
    (
        "aiplatform-v1/gemini-2.5-flash-preview-tts",
        "https://aiplatform.googleapis.com/v1/publishers/google/models/gemini-2.5-flash-preview-tts:generateContent",
        "query",
    ),
    (
        "generativelanguage/gemini-2.5-pro-preview-tts",
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-pro-preview-tts:generateContent",
        "header",
    ),
    (
        "aiplatform-v1beta1/gemini-2.5-flash-tts",
        "https://aiplatform.googleapis.com/v1beta1/publishers/google/models/gemini-2.5-flash-tts:generateContent",
        "query",
    ),
]

VOICE_PROFILES = {
    "lydia": {
        "voice_name": "Leda",
        "style": (
            "Read the following Mandarin Chinese line aloud as a cheerful, sweet "
            "5-year-old girl named Lydia. Pronounce 'Ms. Meng', 'Ms. Sarah', 'Ms. Sonali', "
            "'Sherry', and 'Joyce' clearly and naturally alongside clear Putonghua "
            "pronunciation and lively emotion. Output ONLY the spoken line itself:\n"
        ),
    },
    "mom": {
        "voice_name": "Sulafat",
        "style": (
            "Read the following Mandarin Chinese line aloud as a warm, gentle, loving "
            "mother talking to her 5-year-old daughter Lydia. Pronounce 'Ms. Meng' and "
            "'Lydia' clearly alongside clear Putonghua pronunciation and caring emotion. "
            "Output ONLY the spoken line itself:\n"
        ),
    },
    "teacher": {
        "voice_name": "Aoede",
        "style": (
            "Read the following Mandarin Chinese line aloud as a kind, warm, smiling "
            "kindergarten teacher named Ms. Meng talking gently to a 5-year-old girl "
            "named Lydia. Pronounce 'Ms. Sarah', 'Ms. Meng', and 'Lydia' clearly alongside "
            "clear Putonghua pronunciation. Output ONLY the spoken line itself:\n"
        ),
    },
    "sarah": {
        "voice_name": "Kore",
        "style": (
            "Read the following Mandarin Chinese line aloud as a warm, cheerful, creative "
            "kindergarten art teacher named Ms. Sarah talking gently to a 5-year-old girl "
            "named Lydia. Pronounce 'Ms. Sarah', 'Ms. Meng', and 'Lydia' clearly and naturally "
            "alongside clear Putonghua pronunciation. Output ONLY the spoken line itself:\n"
        ),
    },
    "friend": {
        "voice_name": "Puck",
        "style": (
            "Read the following Mandarin Chinese line aloud as a cheerful, friendly "
            "5-year-old schoolmate talking to Lydia on the playground. Speak naturally "
            "with clear Putonghua pronunciation and lively emotion. "
            "Output ONLY the spoken line itself:\n"
        ),
    },
    "sonali": {
        "voice_name": "Despina",
        "style": (
            "Read the following Mandarin Chinese line aloud as a warm, kind, gentle "
            "preschool teacher named Ms. Sonali talking to a 5-year-old girl named Lydia. "
            "Pronounce 'Lydia', 'Ms. Sonali', and 'Ms. Meng' naturally and clearly alongside clear Putonghua. "
            "Output ONLY the spoken line itself:\n"
        ),
    },
    "sherry": {
        "voice_name": "Zephyr",
        "style": (
            "Read the following Mandarin Chinese line aloud as a sweet, cheerful 5-year-old "
            "girl named Sherry talking happily to her friend Lydia. Pronounce 'Sherry' "
            "and 'Lydia' clearly and naturally with lively childlike energy. "
            "Output ONLY the spoken line itself:\n"
        ),
    },
    "joyce": {
        "voice_name": "Laomedeia",
        "style": (
            "Read the following Mandarin Chinese line aloud as a bright, friendly 5-year-old "
            "girl named Joyce talking happily to her friend Lydia. Pronounce 'Joyce' and "
            "'Lydia' clearly and naturally with warm childlike energy. "
            "Output ONLY the spoken line itself:\n"
        ),
    },
}

LINES = [
    # Lydia (17 clips)
    ("lydiaOpening", "lydia-opening.wav", "lydia", "嗯……早上好！今天要上学啦。先在家里找找我的书包和午饭，然后下楼去车库找妈妈吧！"),
    ("lydiaBedBunny", "lydia-bed-bunny.wav", "lydia", "小兔兔，你在被窝里乖乖等我放学回来哦！"),
    ("lydiaAlarmClock", "lydia-alarm-clock.wav", "lydia", "已经七点半啦，不能磨蹭，要抓紧时间准备上学！"),
    ("lydiaWindow", "lydia-window.wav", "lydia", "外面阳光暖洋洋的，今天真是个上学的好天气！"),
    ("lydiaFridgeBeforeLunch", "lydia-fridge-before-lunch.wav", "lydia", "冰箱上贴着我画的全家福！妈妈做的午饭已经放在餐桌上了。"),
    ("lydiaFridgeAfterLunch", "lydia-fridge-after-lunch.wav", "lydia", "冰箱上贴着我画的全家福，真好看！"),
    ("lydiaWallClock", "lydia-wall-clock.wav", "lydia", "滴答滴答……妈妈应该已经在楼下车库等我啦。"),
    ("lydiaScooter", "lydia-scooter.wav", "lydia", "是我心爱的粉色滑板车！不过今天坐妈妈的车去上学。"),
    ("lydiaPickupBackpackOnly", "lydia-pickup-backpack-only.wav", "lydia", "拿到小书包啦！现在去楼下厨房把午饭也带上吧。"),
    ("lydiaPickupBackpackAll", "lydia-pickup-backpack-all.wav", "lydia", "背上小书包啦！书包和午饭都拿齐了，快下楼去车库找妈妈吧！"),
    ("lydiaPickupLunchOnly", "lydia-pickup-lunch-only.wav", "lydia", "拿到午饭啦！妈妈今天一定做了好吃的。对了，我的书包好像还在楼上卧室里！"),
    ("lydiaPickupLunchAll", "lydia-pickup-lunch-all.wav", "lydia", "拿到午饭便当啦！书包和午饭都齐了，可以去车库找妈妈出发咯！"),
    ("lydiaMissingBoth", "lydia-missing-both.wav", "lydia", "哎呀，我差点忘了！我这就回屋里去拿书包和午饭。"),
    ("lydiaMissingBackpack", "lydia-missing-backpack.wav", "lydia", "好呀，我回楼上卧室把书包背上就来！"),
    ("lydiaMissingLunch", "lydia-missing-lunch.wav", "lydia", "对哦！午饭还放在厨房的餐桌上呢，我马上去拿！"),
    ("lydiaReady", "lydia-ready.wav", "lydia", "耶！妈妈，我们出发去上学啦！"),
    ("lydiaBoarding", "lydia-boarding.wav", "lydia", "好耶！坐上妈妈的车，出发去上学咯！"),
    # Mom (4 clips)
    ("momMissingBoth", "mom-missing-both.wav", "mom", "Lydia，早安！你两手空空的呀——你需要带上书包和午饭，我们才能出发哦。"),
    ("momMissingBackpack", "mom-missing-backpack.wav", "mom", "午饭已经带好啦，真棒！不过你还需要带上书包，我们才能出发哦。"),
    ("momMissingLunch", "mom-missing-lunch.wav", "mom", "小书包背上啦，真精神！不过你还需要带上午饭，我们才能出发哦。"),
    ("momReady", "mom-ready.wav", "mom", "书包和午饭都带齐啦，Lydia 真棒！快上车吧，我们出发去上学咯！"),
    # Level 2 (39 clips)
    ("l2MomDropoff", "l2-mom-dropoff.wav", "mom", "Lydia，学校到啦！在学校要听 Ms. Meng 的话，放学妈妈再来接你哦！"),
    ("l2TeacherGreet", "l2-teacher-greet.wav", "teacher", "Lydia 早安！妈妈路上小心呀。Lydia，顺着校园路牌往里走，找到我们的 D8 教室吧！"),
    ("l2LydiaDropoff", "l2-lydia-dropoff.wav", "lydia", "好的 Ms. Meng！妈妈再见，我去找 D8 教室啦！"),
    ("l2SignHint", "l2-sign-hint.wav", "lydia", "路牌写着左边是 C 区，右边是 D 区走廊！我的 D8 教室一定在右边！"),
    ("l2DoorC4", "l2-door-c4.wav", "lydia", "这是 C4 图书角，里面有好多绘本呀！不过我的教室是 D8，得回中庭往右找。"),
    ("l2DoorC5", "l2-door-c5.wav", "lydia", "这是 C5 音乐室，听到小钢琴的声音啦！我的教室是 D8 哦。"),
    ("l2DoorD6", "l2-door-d6.wav", "lydia", "这是 D6 科学室，桌上有放大镜！继续往右找找 D8 吧。"),
    ("l2DoorD7", "l2-door-d7.wav", "lydia", "这是 D7 积木室，离 D8 只差一步啦，就在旁边！"),
    ("l2Flowerbed", "l2-flowerbed.wav", "lydia", "校园大树下面的小花开得真好看！"),
    ("l2TeacherWelcomeD8", "l2-teacher-welcome-d8.wav", "teacher", "太棒啦 Lydia，你顺利找到 D8 教室了！先把小书包放进你的储物格，再把午饭放到午饭架上吧！"),
    ("l2PutBackpack", "l2-put-backpack.wav", "lydia", "把小书包整齐放进写着我名字的储物格里啦！"),
    ("l2PutLunch", "l2-put-lunch.wav", "lydia", "把午饭便当放到午饭架上啦，中午再吃！"),
    ("l2NeedPutAway", "l2-need-put-away.wav", "lydia", "得先把书包和午饭放好，再开始上课哦！"),
    ("l2MengHandoffArt", "l2-meng-handoff-art.wav", "teacher", "书包和午饭都放好啦，真乖！接下来是美术课，我请 Ms. Sarah 过来带你画画哦！"),
    ("l2SarahStartArt", "l2-sarah-start-art.wav", "sarah", "嗨 Lydia！我是 Ms. Sarah！现在上美术课啦，请你拿一张画纸和彩色蜡笔，在课桌上画一朵太阳花交给我吧！"),
    ("l2GetPaper", "l2-get-paper.wav", "lydia", "拿到白白的画纸啦！再去拿彩色蜡笔就能画画了。"),
    ("l2GetCrayons", "l2-get-crayons.wav", "lydia", "拿到彩色蜡笔啦！回课桌画出最漂亮的太阳花吧！"),
    ("l2NeedArtSupplies", "l2-need-art-supplies.wav", "lydia", "画画还需要画纸和彩色蜡笔，先在教室里拿齐吧！"),
    ("l2FinishDrawing", "l2-finish-drawing.wav", "lydia", "哇，大太阳花画好啦！快拿给 Ms. Sarah 看看吧！"),
    ("l2SarahPraiseArt", "l2-sarah-praise-art.wav", "sarah", "哇，Lydia，这朵太阳花画得太漂亮啦！我帮你贴到展示墙上。美术课结束咯，我先回去啦，Ms. Meng 马上回来陪你吃午饭哦！"),
    ("l2MengStartLunch", "l2-meng-start-lunch.wav", "teacher", "叮铃铃——中午到啦 Lydia！Ms. Sarah 把你的太阳花贴得真好看！快去午饭架拿上妈妈做的午饭，到餐桌吃午饭吧！"),
    ("l2TakeLunchToEat", "l2-take-lunch-to-eat.wav", "lydia", "拿到午饭啦！闻起来好香，快去餐桌开动吧！"),
    ("l2NeedLunchFirst", "l2-need-lunch-first.wav", "lydia", "先去午饭架把我的午饭拿过来，才能坐下吃午饭哦！"),
    ("l2EatingLunch", "l2-eating-lunch.wav", "lydia", "嗯，妈妈做的三明治和草莓太好吃啦！吃饱饱的，有力气去玩咯！"),
    ("l2TeacherGoPlayground", "l2-teacher-go-playground.wav", "teacher", "Lydia 吃得真香！现在是操场时间，右边通往操场的门打开啦，快去 Playground 玩吧！"),
    ("l2PlaySlide", "l2-play-slide.wav", "lydia", "嗖——滑滑梯太好玩啦！"),
    ("l2PlaySwing", "l2-play-swing.wav", "lydia", "秋千荡得好高呀，微风吹在脸上真舒服！"),
    ("l2PlaySandbox", "l2-play-sandbox.wav", "lydia", "我在沙坑里堆了一座漂漂亮亮的小城堡！"),
    ("l2FriendAskBall", "l2-friend-ask-ball.wav", "friend", "Lydia，我的彩色小皮球滚进右边的灌木丛里啦，你能帮我捡回来吗？"),
    ("l2FoundBall", "l2-found-ball.wav", "lydia", "找到彩色小皮球啦！快还给小伙伴吧！"),
    ("l2FriendThanks", "l2-friend-thanks.wav", "friend", "太谢谢你啦 Lydia，你真是个热心的好朋友！"),
    ("l2DismissalBell", "l2-dismissal-bell.wav", "lydia", "叮铃铃——放学铃响啦！回 D8 教室拿上我的书包、午饭盒和太阳花画作，再去校道找妈妈吧！"),
    ("l2PackBackpack", "l2-pack-backpack.wav", "lydia", "背上小书包准备回家啦！"),
    ("l2PackLunchbox", "l2-pack-lunchbox.wav", "lydia", "把吃得干干净净的午饭盒也带上回家！"),
    ("l2PackArtwork", "l2-pack-artwork.wav", "lydia", "拿上我画的大太阳花，待会儿要送给妈妈看！"),
    ("l2TeacherStillSchool", "l2-teacher-still-school.wav", "teacher", "还没放学呢 Lydia，先去教室和操场完成今天的活动吧！"),
    ("l2TeacherMissingItems", "l2-teacher-missing-items.wav", "teacher", "Lydia，你还有东西落在这间教室里呢！记得把书包、午饭盒和太阳花画作都拿齐，再去找妈妈回家哦。"),
    ("l2LydiaGoBackPack", "l2-lydia-go-back-pack.wav", "lydia", "好的 Ms. Meng，我现在就在教室里把落下的东西都拿齐！"),
    ("l2TeacherGoodbye", "l2-teacher-goodbye.wav", "teacher", "东西都带齐啦！Lydia 今天找教室、画太阳花、乖乖吃午饭还帮了小伙伴，真棒！明天见哦！"),
    ("l2MomPickup", "l2-mom-pickup.wav", "mom", "哇，这朵太阳花画得真好看！快上车吧 Lydia，我们回家咯！"),
    ("l2LydiaGoHome", "l2-lydia-go-home.wav", "lydia", "Ms. Meng 再见！妈妈，我今天在学校玩得超级开心！"),
    # Level 2 - D7 Classroom (Ms. Sonali, Sherry, Joyce)
    ("l2SonaliNotYourClass", "l2-sonali-not-your-class.wav", "sonali", "早安 Lydia！我是 Ms. Sonali。欢迎来 D7 教室，不过这里不是你的班级哦，你应该去旁边的 D8 教室找 Ms. Meng！"),
    ("l2LydiaReplySonali", "l2-lydia-reply-sonali.wav", "lydia", "谢谢 Ms. Sonali！那我和好朋友 Sherry 还有 Joyce 打个招呼，马上就去 D8 教室啦！"),
    ("l2LydiaToSherry", "l2-lydia-to-sherry.wav", "lydia", "嗨 Sherry！原来你在 D7 教室玩积木呀，我差点走错班啦！"),
    ("l2SherryReply", "l2-sherry-reply.wav", "sherry", "嗨 Lydia！我是 Sherry，好开心见到你！快去旁边的 D8 教室吧，下课一起玩哦！"),
    ("l2LydiaToJoyce", "l2-lydia-to-joyce.wav", "lydia", "嗨 Joyce！早上好呀，你在 D7 教室看绘本呢！"),
    ("l2JoyceReply", "l2-joyce-reply.wav", "joyce", "早上好 Lydia！我是 Joyce，你的 D8 教室就在隔壁哦，待会儿操场见！"),
    # Level 2 - Playground (Sherry & Joyce + closed D7)
    ("l2D7ClosedPlayground", "l2-d7-closed-playground.wav", "lydia", "D7 教室的门关着呢，Ms. Sonali、Sherry 和 Joyce 都去操场玩啦！"),
    ("l2PgLydiaToSherry", "l2-pg-lydia-to-sherry.wav", "lydia", "Sherry！你真的来操场啦，我们一起玩滑梯和秋千吧！"),
    ("l2PgSherryReply", "l2-pg-sherry-reply.wav", "sherry", "耶，Lydia！太棒啦，我是 Sherry，操场的阳光好暖和，我们一起玩个痛快！"),
    ("l2PgLydiaToJoyce", "l2-pg-lydia-to-joyce.wav", "lydia", "Joyce！你也来操场玩啦，你看那个沙坑城堡好漂亮呀！"),
    ("l2PgJoyceReply", "l2-pg-joyce-reply.wav", "joyce", "嗨 Lydia！我是 Joyce，我们一起堆沙子、玩滑梯，今天在学校太开心啦！"),
    # Level 2 - Dismissal Mom check + 7 specific missing-item lines
    ("l2MomCheckForgot", "l2-mom-check-forgot.wav", "mom", "Lydia，放学啦！先想想有没有落下什么东西在教室里呀？我们要把东西都带齐了再回家哦。"),
    ("l2LydiaForgotAll", "l2-lydia-forgot-all.wav", "lydia", "哎呀，我的书包、午饭盒和太阳花画作都忘在 D8 教室啦！我这就回去拿！"),
    ("l2LydiaForgotBpLu", "l2-lydia-forgot-bp-lu.wav", "lydia", "哎呀，我的书包和午饭盒还忘在 D8 教室里呢！我马上去拿！"),
    ("l2LydiaForgotBpArt", "l2-lydia-forgot-bp-art.wav", "lydia", "哎呀，我的书包和太阳花画作还忘在 D8 教室里呢！我马上去拿！"),
    ("l2LydiaForgotLuArt", "l2-lydia-forgot-lu-art.wav", "lydia", "哎呀，我的午饭盒和太阳花画作还忘在 D8 教室里呢！我马上去拿！"),
    ("l2LydiaForgotBp", "l2-lydia-forgot-bp.wav", "lydia", "哎呀，我忘了拿小书包啦！它还在 D8 教室的储物格里，我马上去拿！"),
    ("l2LydiaForgotLu", "l2-lydia-forgot-lu.wav", "lydia", "哎呀，我忘了拿午饭盒啦！它还在 D8 教室的午饭架上，我马上去拿！"),
    ("l2LydiaForgotArt", "l2-lydia-forgot-art.wav", "lydia", "哎呀，我忘了拿太阳花画作啦！它还贴在 D8 教室的展示墙上，我马上去拿！"),
    # Level 2 - Main-task off-task reminders (Lydia)
    ("l2TaskFindD8", "l2-task-find-d8.wav", "lydia", "我现在得先找到我的 D8 教室，Ms. Meng 还在等我呢！"),
    ("l2TaskPutAway", "l2-task-put-away.wav", "lydia", "我现在要先回 D8 教室，把书包和午饭放好才行！"),
    ("l2TaskArtClass", "l2-task-art-class.wav", "lydia", "现在是美术课时间，我要回 D8 教室画太阳花交给 Ms. Sarah！"),
    ("l2TaskLunchTime", "l2-task-lunch-time.wav", "lydia", "中午到啦，我得回 D8 教室吃妈妈做的午饭呢！"),
    ("l2TaskPlayground", "l2-task-playground.wav", "lydia", "现在是操场自由活动时间，快去操场玩设施、帮帮小伙伴吧！"),
    ("l2TaskPackUp", "l2-task-pack-up.wav", "lydia", "已经放学啦，我得赶紧回 D8 教室把书包、午饭盒和太阳花画作拿齐！"),
    ("l2TaskGoHome", "l2-task-go-home.wav", "lydia", "东西都拿齐啦！妈妈已经在校道接送点等我了，快去坐车回家吧！"),
    ("l2TeacherPlaygroundDismissal", "l2-teacher-playground-dismissal.wav", "teacher", "放学啦 Lydia，可以回家咯！记得先回 D8 教室，把你的书包、午饭盒和太阳花画作都拿齐哦。"),
    ("l2LydiaPlaygroundDismissal", "l2-lydia-playground-dismissal.wav", "lydia", "太好啦，放学咯！我这就回 D8 教室把书包、午饭盒和太阳花画作都拿齐！"),
    ("l2TeacherAllPackedGoCar", "l2-teacher-all-packed-go-car.wav", "teacher", "书包、午饭盒和太阳花画作都拿齐啦，真棒 Lydia！妈妈的车已经在校道接送点等你了，快去找妈妈上车回家吧！"),
    ("l2LydiaAllPackedGoCar", "l2-lydia-all-packed-go-car.wav", "lydia", "好呀 Ms. Meng，我现在就去校道找妈妈！"),
]

BACKOFF_SECONDS = [5, 12, 25, 45, 65]


def redact(text: str, key: str) -> str:
    if not text:
        return ""
    out = re.sub(r"([?&]key=)[^&\s\"']+", r"\1REDACTED", text)
    if key:
        out = out.replace(key, "REDACTED")
    return out


def load_api_key(key_file: str) -> str:
    env_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if env_key:
        return env_key
    if not os.path.isfile(key_file):
        raise FileNotFoundError(f"API key file not found: {key_file}")
    with open(key_file, "r", encoding="utf-8") as f:
        key = f.read().strip()
    if not key:
        raise ValueError(f"API key file is empty: {key_file}")
    return key


def validate_wav(path: str):
    if not os.path.isfile(path):
        return False, "missing"
    try:
        with wave.open(path, "rb") as w:
            channels = w.getnchannels()
            sampwidth = w.getsampwidth()
            rate = w.getframerate()
            frames = w.getnframes()
            raw = w.readframes(frames)
    except Exception as exc:
        return False, f"invalid wav: {exc}"

    if frames <= 0 or rate <= 0:
        return False, "empty frames"
    duration = frames / float(rate)
    if duration < 0.35:
        return False, f"too short ({duration:.2f}s)"
    if sampwidth != 2:
        return True, f"{duration:.2f}s {rate}Hz {channels}ch ({sampwidth*8}-bit)"
    sample_count = len(raw) // 2
    if sample_count == 0:
        return False, "no samples"
    samples = struct.unpack(f"<{sample_count}h", raw[: sample_count * 2])
    mean_sq = sum(s * s for s in samples) / float(sample_count)
    rms = math.sqrt(mean_sq)
    if rms <= 100.0:
        return False, f"silent/quiet (rms={rms:.1f})"
    return True, f"{duration:.2f}s {rate}Hz {channels}ch rms={rms:.0f}"


def save_audio_bytes(out_path: str, audio_bytes: bytes, mime_type: str):
    tmp_path = out_path + ".tmp"
    mime_lower = (mime_type or "").lower()
    if mime_lower.startswith("audio/wav") or audio_bytes[:4] == b"RIFF":
        with open(tmp_path, "wb") as f:
            f.write(audio_bytes)
    else:
        match = re.search(r"rate=(\d+)", mime_lower)
        sample_rate = int(match.group(1)) if match else 24000
        with wave.open(tmp_path, "wb") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(sample_rate)
            wf.writeframes(audio_bytes)
    os.replace(tmp_path, out_path)


def extract_audio_from_response(payload: dict):
    candidates = payload.get("candidates") or []
    for cand in candidates:
        content = cand.get("content") or {}
        for part in content.get("parts") or []:
            inline = part.get("inlineData") or part.get("inline_data")
            if inline and inline.get("data"):
                raw = base64.b64decode(inline["data"])
                mime = inline.get("mimeType") or inline.get("mime_type") or ""
                return raw, mime
    return None, None


def call_tts_endpoint(url: str, auth_mode: str, api_key: str, voice_name: str, text_prompt: str, timeout: int = 90):
    req_url = url
    headers = {"Content-Type": "application/json"}
    if auth_mode == "query":
        sep = "&" if "?" in url else "?"
        req_url = f"{url}{sep}key={urllib.parse.quote(api_key, safe='')}"
    else:
        headers["x-goog-api-key"] = api_key

    body = {
        "contents": [{"role": "user", "parts": [{"text": text_prompt}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {
                "voiceConfig": {
                    "prebuiltVoiceConfig": {
                        "voiceName": voice_name,
                    }
                }
            },
        },
    }
    data = json.dumps(body, ensure_ascii=False).encode("utf-8")
    req = urllib.request.Request(req_url, data=data, headers=headers, method="POST")

    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            raw_json = resp.read().decode("utf-8", errors="replace")
            return resp.status, json.loads(raw_json), None, None
    except urllib.error.HTTPError as err:
        err_body = ""
        try:
            err_body = err.read().decode("utf-8", errors="replace")
        except Exception:
            pass
        retry_after = err.headers.get("Retry-After") if err.headers else None
        msg = redact(err_body[:320].replace("\n", " "), api_key)
        return err.code, None, msg, retry_after
    except Exception as exc:
        msg = redact(str(exc), api_key)
        return 0, None, msg, None


def generate_with_retry(endpoint, api_key: str, voice_name: str, text_prompt: str, out_path: str):
    label, url, auth_mode = endpoint
    for attempt in range(len(BACKOFF_SECONDS) + 1):
        status, payload, err_msg, retry_after = call_tts_endpoint(
            url, auth_mode, api_key, voice_name, text_prompt
        )
        if status == 200 and payload:
            audio_bytes, mime = extract_audio_from_response(payload)
            if audio_bytes:
                save_audio_bytes(out_path, audio_bytes, mime)
                ok, info = validate_wav(out_path)
                if ok:
                    return True, info, None
                err_msg = f"audio validation failed: {info}"
                status = 500  # retry invalid/silent output
            else:
                err_msg = "HTTP 200 but no inline audio data in response"
                status = 500

        retriable = status in (0, 429, 500, 502, 503, 504)
        if not retriable or attempt >= len(BACKOFF_SECONDS):
            return False, None, f"[{label}] HTTP {status}: {err_msg}"

        wait_s = BACKOFF_SECONDS[attempt]
        if retry_after:
            try:
                wait_s = max(wait_s, min(90, int(float(retry_after))))
            except ValueError:
                pass
        print(f"    Retryable error (HTTP {status}) on {label}; waiting {wait_s}s before retry {attempt + 1}...")
        time.sleep(wait_s)

    return False, None, "exhausted retries"


def probe_endpoint(api_key: str, voice_id: str, filename: str, speaker: str, line_text: str, out_dir: str):
    profile = VOICE_PROFILES[speaker]
    prompt = profile["style"] + line_text
    out_path = os.path.join(out_dir, filename)
    errors = []

    print("Probing candidate Gemini TTS endpoints...")
    for ep in CANDIDATE_ENDPOINTS:
        label, url, auth_mode = ep
        print(f"  Trying {label} ({auth_mode} auth)...")
        status, payload, err_msg, _ = call_tts_endpoint(
            url, auth_mode, api_key, profile["voice_name"], prompt
        )
        if status == 200 and payload:
            audio_bytes, mime = extract_audio_from_response(payload)
            if audio_bytes:
                save_audio_bytes(out_path, audio_bytes, mime)
                ok, info = validate_wav(out_path)
                if ok:
                    print(f"  SELECTED endpoint: {label} (mime={mime or 'pcm'})")
                    return ep, info, None
                errors.append(f"{label}: audio invalid ({info})")
                continue
            errors.append(f"{label}: HTTP 200 without audio data")
            continue
        errors.append(f"{label}: HTTP {status} {err_msg}")
        print(f"    Failed: HTTP {status} {err_msg}")
        if status == 429:
            # Endpoint likely exists and accepted auth, hit rate limit
            print(f"  SELECTED endpoint (rate-limited during probe, will retry): {label}")
            return ep, None, None
    return None, None, "; ".join(errors)


def main():
    parser = argparse.ArgumentParser(description="Generate Level 1 voice clips with Gemini TTS.")
    parser.add_argument("--key-file", default=DEFAULT_KEY_FILE, help="Path to Gemini API key file")
    parser.add_argument("--out-dir", default=DEFAULT_AUDIO_DIR, help="Output directory for WAV files")
    parser.add_argument("--force", action="store_true", help="Regenerate even if valid WAV exists")
    parser.add_argument("--delay", type=float, default=1.0, help="Delay in seconds between requests")
    args = parser.parse_args()

    os.makedirs(args.out_dir, exist_ok=True)
    api_key = load_api_key(args.key_file)
    print(f"Loaded API key from {args.key_file} (length={len(api_key)}, redacted).")

    pending = []
    skipped = []
    for item in LINES:
        voice_id, filename, speaker, text = item
        out_path = os.path.join(args.out_dir, filename)
        if not args.force:
            ok, info = validate_wav(out_path)
            if ok:
                skipped.append((filename, info))
                continue
        pending.append(item)

    if not pending:
        print(f"All {len(LINES)} voice files already exist and are valid.")
        return 0

    print(f"Total lines: {len(LINES)}, valid existing: {len(skipped)}, to generate: {len(pending)}")

    selected_ep = None
    succeeded = []
    failed = []

    # Probe with the first pending line
    first = pending[0]
    selected_ep, probe_info, probe_err = probe_endpoint(
        api_key, first[0], first[1], first[2], first[3], args.out_dir
    )
    if not selected_ep:
        print(f"ERROR: All candidate endpoints failed: {probe_err}", file=sys.stderr)
        return 2

    if probe_info:
        print(f"  [1/{len(pending)}] OK {first[1]} ({probe_info})")
        succeeded.append((first[1], probe_info))
        remaining = pending[1:]
    else:
        remaining = pending

    for idx, (voice_id, filename, speaker, text) in enumerate(remaining, start=len(succeeded) + 1):
        if args.delay > 0 and (idx > 1 or probe_info):
            time.sleep(args.delay)
        profile = VOICE_PROFILES[speaker]
        prompt = profile["style"] + text
        out_path = os.path.join(args.out_dir, filename)
        print(f"  [{idx}/{len(pending)}] Generating {filename} ({speaker}/{profile['voice_name']})...")
        ok, info, err = generate_with_retry(selected_ep, api_key, profile["voice_name"], prompt, out_path)
        if ok:
            print(f"    OK {filename} ({info})")
            succeeded.append((filename, info))
        else:
            print(f"    FAIL {filename}: {err}", file=sys.stderr)
            failed.append((filename, err))

    print("\n=== Summary ===")
    print(f"Endpoint: {selected_ep[0]}")
    print(f"Skipped existing: {len(skipped)}")
    print(f"Generated: {len(succeeded)}")
    print(f"Failed: {len(failed)}")
    if failed:
        for fn, err in failed:
            print(f"  FAIL {fn}: {err}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
