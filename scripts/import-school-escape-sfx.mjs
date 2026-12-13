// One-time import of the completed connector-generated audio. No API key or generation charges.
// The expiring URLs are read-only for these specific game assets, intended for public deployment.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const items=[
  {
    "file": "school12-ambience-invasion.mp3",
    "id": "iQgdFO74DeKGMaPwueVL",
    "duration": 30,
    "url": "https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/ei1ccjuYYNtD6o1Noxsr/iQgdFO74DeKGMaPwueVL/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-sound-effects-v2_Long%20quiet%20eeri_2026-12-13T11%3A42%3A29.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-sound-effects-v2_Long%2520quiet%2520eeri_2026-12-13T11%253A42%253A29.mp3&Expires=1797170400&KeyName=assets-cdn-key-1&Signature=W4a-mIjOQaCxMPEnfVABVzB7qdY="
  },
  {
    "file": "school12-ambience-roof.mp3",
    "id": "Nuy6ORBvebRXeRpbJjJ2",
    "duration": 20,
    "url": "https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/ZgmhY08XzElVBUgr9dzz/Nuy6ORBvebRXeRpbJjJ2/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-sound-effects-v2_Steady%20idling%20h_2026-12-13T11%3A42%3A27.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-sound-effects-v2_Steady%2520idling%2520h_2026-12-13T11%253A42%253A27.mp3&Expires=1797170400&KeyName=assets-cdn-key-1&Signature=lnuvNTDGonB_i0Ioley4h2A5xzA="
  },
  {
    "file": "school12-ambience-flight.mp3",
    "id": "7q7VeHB7zC6lv8vetPBV",
    "duration": 20,
    "url": "https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/PbNW9iIXgjWCnNFVDviq/7q7VeHB7zC6lv8vetPBV/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-sound-effects-v2_Continuous%20exte_2026-12-13T11%3A42%3A27.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-sound-effects-v2_Continuous%2520exte_2026-12-13T11%253A42%253A27.mp3&Expires=1797170400&KeyName=assets-cdn-key-1&Signature=wGbonkj0Ugot6C5uyUhkk0dDDMs="
  },
  {
    "file": "school12-glass-break.mp3",
    "id": "PJFbUUBHXmeE4Cz0kuIN",
    "duration": 2,
    "url": "https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/594tLEE5AXR8AT4SoS1T/PJFbUUBHXmeE4Cz0kuIN/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-sound-effects-v2_Sharp%20crash%20of%20_2026-12-13T11%3A41%3A21.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-sound-effects-v2_Sharp%2520crash%2520of%2520_2026-12-13T11%253A41%253A21.mp3&Expires=1797170400&KeyName=assets-cdn-key-1&Signature=iMejxkU7jGKl9vB88Mth1O_p5Do="
  },
  {
    "file": "school12-alien-growl.mp3",
    "id": "1EQCtatFGgIwdx1dEp5y",
    "duration": 3,
    "url": "https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/sWKBK438MyoEWiQsfjWY/1EQCtatFGgIwdx1dEp5y/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-sound-effects-v2_Short%20low%20distu_2026-12-13T11%3A41%3A25.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-sound-effects-v2_Short%2520low%2520distu_2026-12-13T11%253A41%253A25.mp3&Expires=1797170400&KeyName=assets-cdn-key-1&Signature=WH4GQJ7HOtJjZd32nsAcRw0jrMc="
  },
  {
    "file": "school12-alien-lunge.mp3",
    "id": "ImOAce43vlR2GGMu5vuS",
    "duration": 2,
    "url": "https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/Fi7Xamz1JDgHUzN1hLUP/ImOAce43vlR2GGMu5vuS/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-sound-effects-v2_Short%20sudden%20sn_2026-12-13T11%3A41%3A26.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-sound-effects-v2_Short%2520sudden%2520sn_2026-12-13T11%253A41%253A26.mp3&Expires=1797170400&KeyName=assets-cdn-key-1&Signature=DE24mMBAe7gq63dySj8klxb6kCk="
  },
  {
    "file": "school12-alien-gallop.mp3",
    "id": "crvtWeO5BeyLkzPKDEDc",
    "duration": 1,
    "url": "https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/9IBaVmI5bJQCjMVkEzEf/crvtWeO5BeyLkzPKDEDc/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-sound-effects-v2_Quick%20sequence%20_2026-12-13T11%3A41%3A28.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-sound-effects-v2_Quick%2520sequence%2520_2026-12-13T11%253A41%253A28.mp3&Expires=1797170400&KeyName=assets-cdn-key-1&Signature=AI6E_5-6niJK7GAAyc5lK1UVMnM="
  },
  {
    "file": "school12-alien-hit.mp3",
    "id": "dW2CovJZv8ViTISo5PTR",
    "duration": 1,
    "url": "https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/iHhd7J1TWzfht3USDCsa/dW2CovJZv8ViTISo5PTR/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-sound-effects-v2_Short%20martial%20a_2026-12-13T11%3A41%3A31.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-sound-effects-v2_Short%2520martial%2520a_2026-12-13T11%253A41%253A31.mp3&Expires=1797170400&KeyName=assets-cdn-key-1&Signature=XhlnEvVDWjmTNZ8K4sRDMHYlldw="
  },
  {
    "file": "school12-alien-fall.mp3",
    "id": "7DOwHx9vexS7lcZhCeBp",
    "duration": 1,
    "url": "https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/t8OGk0ofOQD2ChBSuzh4/7DOwHx9vexS7lcZhCeBp/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-sound-effects-v2_Short%20descendin_2026-12-13T11%3A41%3A33.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-sound-effects-v2_Short%2520descendin_2026-12-13T11%253A41%253A33.mp3&Expires=1797170400&KeyName=assets-cdn-key-1&Signature=cFxl3RD_kFLu4gVMTv0KtfW7MDs="
  },
  {
    "file": "school12-glass-rattle.mp3",
    "id": "FM6pI2oXE5pMawmkVRjv",
    "duration": 1,
    "url": "https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/j4daZD0sDEA8OcuwM1TQ/FM6pI2oXE5pMawmkVRjv/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-sound-effects-v2_Brief%20metal-fra_2026-12-13T11%3A41%3A36.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-sound-effects-v2_Brief%2520metal-fra_2026-12-13T11%253A41%253A36.mp3&Expires=1797170400&KeyName=assets-cdn-key-1&Signature=wnqk0JTQ-6OSHVM8s_6SdmGf7Mo="
  }
];
items.push(...[
  {
    "file": "school12-voice-leave-01.mp3",
    "id": "Dc6VU0XrXBPbG4ts4P9l",
    "duration": 2.24,
    "url": "https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/X5BjzQj7bpuBtacZCEZn/Dc6VU0XrXBPbG4ts4P9l/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-v4_%5Bhurried%2C%20conve_2026-12-13T12%3A00%3A54.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-v4_%255Bhurried%252C%2520conve_2026-12-13T12%253A00%253A54.mp3&Expires=1797174000&KeyName=assets-cdn-key-1&Signature=wZfjUsJXWJNQCTP7lAcbpfRDjLk="
  },
  {
    "file": "school12-voice-leave-02.mp3",
    "id": "wHUu4aEaCBPOubH2fshn",
    "duration": 2.08,
    "url": "https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/B5fb3lg6GjMo1s8d8bcI/wHUu4aEaCBPOubH2fshn/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-v4_%5Bcalm%2C%20decisive_2026-12-13T12%3A00%3A56.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-v4_%255Bcalm%252C%2520decisive_2026-12-13T12%253A00%253A56.mp3&Expires=1797174000&KeyName=assets-cdn-key-1&Signature=sBBTrG-bMPB5PXNgigzmHBUYd-o="
  },
  {
    "file": "school12-voice-door.mp3",
    "id": "0zjkCzYG41EocwY1MRH6",
    "duration": 2.56,
    "url": "https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/SXXi6MbapA2KAVWx6ImN/0zjkCzYG41EocwY1MRH6/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-v4_%5Bstartled%2C%20conf_2026-12-13T12%3A01%3A00.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-v4_%255Bstartled%252C%2520conf_2026-12-13T12%253A01%253A00.mp3&Expires=1797174000&KeyName=assets-cdn-key-1&Signature=tjESujFl22hcVVoZCwh_E5UQRnk="
  },
  {
    "file": "school12-voice-warning.mp3",
    "id": "Ok8aQiulE6ktMJk0GHuk",
    "duration": 1.36,
    "url": "https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/WGT2pxBT98lgz4nbaEsk/Ok8aQiulE6ktMJk0GHuk/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-v4_%5Bshouting%2C%20urge_2026-12-13T12%3A01%3A02.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-v4_%255Bshouting%252C%2520urge_2026-12-13T12%253A01%253A02.mp3&Expires=1797174000&KeyName=assets-cdn-key-1&Signature=GGV7Jed65sDBGqP_4dQfSa4i5HE="
  },
  {
    "file": "school12-voice-retreat.mp3",
    "id": "hNjH4oY2HFUdxBVQDn7D",
    "duration": 1.92,
    "url": "https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/rceF9jlHsR3IUSeT8yaT/hNjH4oY2HFUdxBVQDn7D/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-v4_%5Bshouting%2C%20brea_2026-12-13T12%3A01%3A05.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-v4_%255Bshouting%252C%2520brea_2026-12-13T12%253A01%253A05.mp3&Expires=1797174000&KeyName=assets-cdn-key-1&Signature=81t2KyQ0hon-FVuyIAdjtWQulr8="
  },
  {
    "file": "school12-voice-hello.mp3",
    "id": "psAcKICHKdN4zLfzVZnW",
    "duration": 1.04,
    "url": "https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/3t7Od97h82htXi6LEsSq/psAcKICHKdN4zLfzVZnW/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-v4_%5Bcasual%2C%20deadpa_2026-12-13T12%3A01%3A08.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-v4_%255Bcasual%252C%2520deadpa_2026-12-13T12%253A01%253A08.mp3&Expires=1797174000&KeyName=assets-cdn-key-1&Signature=UPg3OcyKthODBquEWN_aoIl2W94="
  },
  {
    "file": "school12-voice-reply.mp3",
    "id": "2E2gK47l1EYWJAIEGyz6",
    "duration": 0.8,
    "url": "https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/iC7KFZt3UtOBdqgQ1Lc7/2E2gK47l1EYWJAIEGyz6/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-v4_%5Bcasual%2C%20deadpa_2026-12-13T12%3A01%3A11.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-v4_%255Bcasual%252C%2520deadpa_2026-12-13T12%253A01%253A11.mp3&Expires=1797174000&KeyName=assets-cdn-key-1&Signature=rqem2CS-AAc2kQBI_-PSC--f7HU="
  },
  {
    "file": "school12-voice-stairs.mp3",
    "id": "ioJ5WpKOAmPyE2BlLDZu",
    "duration": 2,
    "url": "https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/bFarOtK7tu7BwQFiEPEN/ioJ5WpKOAmPyE2BlLDZu/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-v4_%5Bbreathless%2C%20sl_2026-12-13T12%3A01%3A15.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-v4_%255Bbreathless%252C%2520sl_2026-12-13T12%253A01%253A15.mp3&Expires=1797174000&KeyName=assets-cdn-key-1&Signature=SFGOop5-syL8jYZjKT9RwZ3zliE="
  },
  {
    "file": "school12-voice-roof.mp3",
    "id": "UHAsoJbeSuquO8An7gOd",
    "duration": 1.2,
    "url": "https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/D2QGJazbM30265onOJGD/UHAsoJbeSuquO8An7gOd/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-v4_%5Burgent%2C%20decisi_2026-12-13T12%3A01%3A17.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-v4_%255Burgent%252C%2520decisi_2026-12-13T12%253A01%253A17.mp3&Expires=1797174000&KeyName=assets-cdn-key-1&Signature=WM_xNi6A4qRLF35o9vl1Ps5PEmI="
  },
  {
    "file": "school12-voice-teacher-check.mp3",
    "id": "QT70wiE08sCJZbo7d4U2",
    "duration": 3.52,
    "url": "https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/5w3C99HsVZ68y5ietsP5/QT70wiE08sCJZbo7d4U2/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-v4_%5Bcalm%2C%20deadpan%2C_2026-12-13T12%3A01%3A21.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-v4_%255Bcalm%252C%2520deadpan%252C_2026-12-13T12%253A01%253A21.mp3&Expires=1797174000&KeyName=assets-cdn-key-1&Signature=EFmzwq7zQMGRa8ZoFZ_pzXJLfMI="
  },
  {
    "file": "school12-voice-girls-check-yerin.mp3",
    "id": "lzxIo8ENESGtVKmfo2dS",
    "duration": 2,
    "url": "https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/M4G4bkD5TK7bpoet6WDq/lzxIo8ENESGtVKmfo2dS/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-v4_%5Bpolite%2C%20brisk%2C_2026-12-13T12%3A01%3A22.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-v4_%255Bpolite%252C%2520brisk%252C_2026-12-13T12%253A01%253A22.mp3&Expires=1797174000&KeyName=assets-cdn-key-1&Signature=zS5wNMPOBva_fM1af_IvhbmMkIE="
  },
  {
    "file": "school12-voice-girls-check-subin.mp3",
    "id": "y6YOiwg3u3OBjEynPTux",
    "duration": 2.08,
    "url": "https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/JfpLPgtqL4ZpiUmzSZwt/y6YOiwg3u3OBjEynPTux/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-v4_%5Bpolite%2C%20brisk%2C_2026-12-13T12%3A01%3A25.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-v4_%255Bpolite%252C%2520brisk%252C_2026-12-13T12%253A01%253A25.mp3&Expires=1797174000&KeyName=assets-cdn-key-1&Signature=pIFOTUUPgQlcn1GkiMNlHxsGgoc="
  },
  {
    "file": "school12-voice-helicopter.mp3",
    "id": "Ahjjo0jiWZ5LQvcMLctH",
    "duration": 2.08,
    "url": "https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/vLoZMiMfSgE2yTtejoSj/Ahjjo0jiWZ5LQvcMLctH/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-v4_%5Bexcited%2C%20relie_2026-12-13T12%3A01%3A27.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-v4_%255Bexcited%252C%2520relie_2026-12-13T12%253A01%253A27.mp3&Expires=1797174000&KeyName=assets-cdn-key-1&Signature=s95mWdjGYudjLu_2GusbnfFmh2Q="
  },
  {
    "file": "school12-voice-board.mp3",
    "id": "b9ve2MwdW7vM7kbNmslv",
    "duration": 1.68,
    "url": "https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/aWu4ZQj2AO9BD6cI95ZL/b9ve2MwdW7vM7kbNmslv/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-v4_%5Bshouting%2C%20urge_2026-12-13T12%3A01%3A30.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-v4_%255Bshouting%252C%2520urge_2026-12-13T12%253A01%253A30.mp3&Expires=1797174000&KeyName=assets-cdn-key-1&Signature=8uMJqwrLmBfTRnwtIrvijKAcA80="
  },
  {
    "file": "school12-voice-jump.mp3",
    "id": "eutzD9tC34dGpO3j9Zw5",
    "duration": 2,
    "url": "https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/g8mOK0wbxR6kfc4EXQWa/eutzD9tC34dGpO3j9Zw5/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-v4_%5Bshouting%2C%20conf_2026-12-13T12%3A01%3A34.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-v4_%255Bshouting%252C%2520conf_2026-12-13T12%253A01%253A34.mp3&Expires=1797174000&KeyName=assets-cdn-key-1&Signature=_n6MyqRTkPZ7qCY5qFdFXy2LQnw="
  },
  {
    "file": "school12-voice-ending-01.mp3",
    "id": "oHmDqSm0CZQ5NEmZXo8R",
    "duration": 3.04,
    "url": "https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/MQ6a0CVzAobnnWC2bpU4/oHmDqSm0CZQ5NEmZXo8R/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-v4_%5Bsighs%20with%20rel_2026-12-13T12%3A01%3A35.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-v4_%255Bsighs%2520with%2520rel_2026-12-13T12%253A01%253A35.mp3&Expires=1797174000&KeyName=assets-cdn-key-1&Signature=Yy5eDfd9pozKKtCQ7JKXxpn2LdM="
  },
  {
    "file": "school12-voice-ending-02.mp3",
    "id": "AcCGUzuB1tPyluwL0Ue9",
    "duration": 2.88,
    "url": "https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/glNAx6f9VR5aWd1n5nQ7/AcCGUzuB1tPyluwL0Ue9/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-v4_%5Bsuddenly%20worri_2026-12-13T12%3A01%3A39.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-v4_%255Bsuddenly%2520worri_2026-12-13T12%253A01%253A39.mp3&Expires=1797174000&KeyName=assets-cdn-key-1&Signature=KLyuExXqyMimuDdD7XGdC73ivzg="
  },
  {
    "file": "school12-voice-ending-03.mp3",
    "id": "gEKu7elX0uRlE7bDPR6H",
    "duration": 1.44,
    "url": "https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/asBHvrL9PIN69VDQBiWG/gEKu7elX0uRlE7bDPR6H/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-v4_%5Bdeadpan%2C%20matte_2026-12-13T12%3A01%3A41.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-v4_%255Bdeadpan%252C%2520matte_2026-12-13T12%253A01%253A41.mp3&Expires=1797174000&KeyName=assets-cdn-key-1&Signature=Fj8-PEGSSFGNdhA2S80ztz4_EQo="
  },
  {
    "file": "school12-voice-ending-04.mp3",
    "id": "IAQxecsgGHOjPbTG8rsT",
    "duration": 2.8,
    "url": "https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/6Tng3Y7TJFCZ3xvCNk2T/IAQxecsgGHOjPbTG8rsT/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-v4_%5Bdevastated%2C%20di_2026-12-13T12%3A01%3A43.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-v4_%255Bdevastated%252C%2520di_2026-12-13T12%253A01%253A43.mp3&Expires=1797174000&KeyName=assets-cdn-key-1&Signature=gz0eYSxZXjIDY5__CDBtzTDV_k4="
  }
]);
const root=resolve('students/exam-trap-adventure/lab/voices');
await mkdir(root,{recursive:true});
const valid=b=>b&&b.length>500&&b.length<3000000&&(b.subarray(0,3).toString()==='ID3'||(b[0]===255&&(b[1]&224)===224));
let failed=0;
await Promise.all(items.map(async item=>{
 const path=resolve(root,item.file);
 try{
 const existing=await readFile(path).catch(e=>{if(e.code==='ENOENT')return null;throw e});
 if(valid(existing)){console.log(item.file+' already installed');return}
 const r=await fetch(item.url,{signal:AbortSignal.timeout(60000)});
 if(!r.ok)throw Error('HTTP '+r.status);
 const b=Buffer.from(await r.arrayBuffer());if(!valid(b))throw Error('Invalid MP3');
 await writeFile(path,b);
 console.log(item.file+' verified '+b.length+' bytes sha256='+createHash('sha256').update(b).digest('hex'));
 }catch(e){failed++;console.error(item.file+': '+e.message)}
}));
// Combine both approved character voices for their simultaneous response.
const duet=resolve(root,'school12-voice-girls-check.mp3');
if(!valid(await readFile(duet).catch(()=>null))){
 try{
  execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',resolve(root,'school12-voice-girls-check-yerin.mp3'),'-i',resolve(root,'school12-voice-girls-check-subin.mp3'),'-filter_complex','[1:a]adelay=70|70[b];[0:a][b]amix=inputs=2:duration=longest:normalize=1','-codec:a','libmp3lame','-b:a','128k',duet],{stdio:'inherit'});
  if(!valid(await readFile(duet)))throw Error('Invalid mixed MP3');
  console.log('school12-voice-girls-check.mp3 verified');
 }catch(e){failed++;console.error(e.message)}
}
if(failed)process.exitCode=1;
