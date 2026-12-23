# ✈️ Sky Explorer & Combat 3D (2P)

เกมบินรอบโลก 3 มิติในเบราว์เซอร์: บิน ลงจอด ลงเดินสำรวจสนามบิน รับส่งผู้โดยสาร และสู้รบ เล่นคนเดียวกับ AI, 2 คนจอเดียว หรือออนไลน์ 2–4 คน
A 3D open-world flying, exploring, passenger and combat game for the browser. Solo + AI wingman, 2 players on one screen, or 2–4 players online.

**▶️ เล่นเลย / Play:** https://fairable-game-studio.github.io/sky-explorer-combat-2p/

## 🎮 โหมด / Modes
| โหมด | Mode | |
|---|---|---|
| ✈️ ผู้โดยสาร | Passenger | รับส่งผู้โดยสาร ไม่มีอาวุธ / fly routes, no weapons |
| ⚔️ รบ | Combat | ปืน มิสไซล์ นิวเคลียร์ ยึดฐาน / guns, missiles, nuke, base capture |
| 🌍 ผสม | All-in-One | ทุกอย่างรวมกัน / everything |

## 🕹️ วิธีเล่น / Controls
| ปุ่มบนจอ / Touch | คีย์บอร์ด P1 / P2 | |
|---|---|---|
| จอย / stick | W A S D / ลูกศร arrows | เลี้ยว เงย ก้ม · เดิน / steer · walk |
| ⬆ เร่ง · ⬇ ผ่อน/เบรก | R F / O L | คันเร่ง / throttle, brake |
| 🔫 🚀 ☢️ ✨ ⚡ | Space E X Z Shift / Enter . , N Shift ขวา | ยิง มิสไซล์ นิวเคลียร์ แฟลร์ บูสต์ |
| 🚪 ลงเครื่อง / 🔑 ขึ้นเครื่อง | Q / P | ออกหรือขึ้นเครื่องบิน / exit or board |
| 👋 / 🍔 | G / I | เรียกผู้โดยสาร เข้าร้าน ขึ้นหอ / call passengers, shops, tower |
| 🎥 🎯 · แตะแผนที่ | V / U (กล้อง camera) | มุมกล้อง เปลี่ยนเป้าหมาย แผนที่ใหญ่ / camera, target, big map |
| 🔄 หมุนจอ P2 | | นั่งตรงข้ามกัน / sit face to face |

ขึ้นบิน: กด ⬆ ค้าง แล้วดันจอยขึ้น · ลงจอด: เล็งรันเวย์ กด ⬇ ค้าง (โหมดช่วยบินจะประคองให้)
Take off: hold ⬆, push the stick up. Land: line up, hold ⬇ (Flight Assist flares for you).

## 📴 เล่นออฟไลน์ / Offline
- เปิดลิงก์ด้านบนครั้งแรกขณะมีเน็ต แล้วเพิ่มลงหน้าจอโฮม: iPhone/iPad (Safari) แชร์ → เพิ่มไปยังหน้าจอโฮม · Android (Chrome) เมนู ⋮ → เพิ่มลงในหน้าจอหลัก
- หรือดาวน์โหลดไฟล์ index.html ไฟล์เดียวแล้วเปิดได้เลย / or download the single index.html and open it
- โหมดออนไลน์ต้องใช้อินเทอร์เน็ต / online rooms need internet

## 🌐 ออนไลน์ / Online
กด 🌐 สร้างห้องออนไลน์ แล้วส่งรหัส 4 ตัวหรือลิงก์ให้เพื่อน ถ้าหลุดหรือปิดหน้า เปิดเกมใหม่ภายใน 2 ชั่วโมงจะกลับห้องเดิมเอง
Create a room and share the 4-character code or link. If you drop out, reopening the game within 2 hours puts you back automatically.

## 🛠️ Build
src/ holds the modules; run python3 src/build.py to write index.html. Three.js r160 (MIT) is bundled. Tests are in test/ (Playwright).
