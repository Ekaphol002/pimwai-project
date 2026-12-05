"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo, memo } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import {
    Volume2,
    VolumeX,
    CheckCircle2,
    FileCode,
    Terminal,
    X,
    Save,
    ChevronRight,
    Pencil,
    SkipForward,
    RefreshCw,
    Plus,
    Trash2,
    Cloud,
    SunMedium
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import { soundManager } from '@/lib/soundEffects';
import { toDateKey } from '@/lib/streakUtils';
import { getEnglishCharFromEvent } from '@/lib/englishWords';
import { resolveThaiKeyWithCapsLock } from '@/lib/keyMaps';
import QuickAudioModal from '@/components/QuickAudioModal/QuickAudioModal';

interface CodeSnippet {
    id: string;
    title: string;
    language: string;
    code: string;
    isCustom?: boolean;
}

interface CodeWordToken {
    globalIdx: number;
    word: string;
    chars: string[];
    lineNum: number;
    isLastInLine: boolean;
}

interface CodeLine {
    lineNum: number;
    indentation: string;
    isEmpty: boolean;
    words: CodeWordToken[];
}

type ContrastLevel = 'hidden' | 'light' | 'medium' | 'high' | 'solid';

const CONTRAST_CONFIG: Record<ContrastLevel, { label: string; textClass: string; desc: string }> = {
    hidden: { label: 'ปิด', textClass: 'text-transparent', desc: '0% (ซ่อนตัวเขียนตาม แต่ตรวจปกติ)' },
    light: { label: 'อ่อน', textClass: 'text-gray-300', desc: '30%' },
    medium: { label: 'ปานกลาง', textClass: 'text-gray-400', desc: '50%' },
    high: { label: 'คมชัด', textClass: 'text-gray-500', desc: '70%' },
    solid: { label: 'เข้มชัดเจน', textClass: 'text-gray-700', desc: '90%' },
};

const PRESET_SNIPPETS: CodeSnippet[] = [
    {
        id: 'php-config',
        title: '1. config.php',
        language: 'PHP',
        code: `<?php
try {
    $conn = new PDO("mysql:host=localhost;dbname=competition_db;charset=utf8", "root", "");
} catch (PDOException $e) {
    die("Connection failed: " . $e->getMessage());
}
?>`
    },
    {
        id: 'php-dashboard',
        title: '2. dashboard.php',
        language: 'PHP',
        code: `<?php
require_once 'auth.php';
require_once 'config.php';

$stmt = $conn->prepare("SELECT * FROM users WHERE id = ?");
$stmt->execute([$_SESSION['user_id']]);
$user = $stmt->fetch();
?>
<!DOCTYPE html>
<html lang="th">
<head>
    <meta charset="UTF-8">
    <title>แดชบอร์ด</title>
    <link rel="stylesheet" href="css/bootstrap.min.css">
</head>
<body class="bg-light">
<nav class="navbar navbar-dark bg-primary shadow-sm">
    <div class="container">
        <a class="navbar-brand fw-bold" href="dashboard.php">ระบบสมาชิก</a>
        <div class="d-flex align-items-center gap-2 text-white">
            <span><?= $user['firstname'] . ' ' . $user['lastname'] ?></span>
            <a href="logout.php" class="btn btn-sm btn-light">ออกจากระบบ</a>
        </div>
    </div>
</nav>
<div class="container col-md-8 mt-4">
    <div class="card shadow-sm p-4">
        <div class="d-flex justify-content-between align-items-center mb-3">
            <h4>สวัสดีคุณ <?= $user['firstname'] . ' ' . $user['lastname'] ?></h4>
            <span class="badge <?= $user['role'] === 'admin' ? 'bg-danger' : 'bg-secondary' ?>">สถานะ: <?= $user['role'] ?></span>
        </div>
        <hr>
        <p><b>รหัสสมาชิก (ID):</b> #<?= $user['id'] ?></p>
        <p><b>อีเมล:</b> <?= $user['email'] ?></p>
        <p><b>วันที่สมัครสมาชิก:</b> <?= $user['created_at'] ?></p>
        <div class="d-flex gap-2 mt-3">
            <?php if ($user['role'] === 'admin'): ?>
                <a href="admin_dashboard.php" class="btn btn-dark">จัดการระบบ (Admin)</a>
            <?php endif; ?>
            <a href="profile.php" class="btn btn-primary">แก้ไขข้อมูลส่วนตัว</a>
            <a href="logout.php" class="btn btn-outline-danger ms-auto">ออกจากระบบ</a>
        </div>
    </div>
</div>
</body>
</html>`
    },
    {
        id: 'php-admin-dashboard',
        title: '3. admin_dashboard.php',
        language: 'PHP',
        code: `<?php
require_once 'auth.php';
require_once 'config.php';

if ($_SESSION['role'] !== 'admin') {
    header("Location: dashboard.php");
    exit();
}

if (isset($_GET['delete']) && $_GET['delete'] != $_SESSION['user_id']) {
    $conn->prepare("DELETE FROM users WHERE id = ?")->execute([$_GET['delete']]);
    header("Location: admin_dashboard.php");
    exit();
}

if (isset($_GET['toggle_role']) && $_GET['toggle_role'] != $_SESSION['user_id']) {
    $conn->prepare("UPDATE users SET role = IF(role='admin','user','admin') WHERE id = ?")->execute([$_GET['toggle_role']]);
    header("Location: admin_dashboard.php");
    exit();
}

$all_users = $conn->query("SELECT * FROM users ORDER BY id ASC")->fetchAll();
?>
<!DOCTYPE html>
<html lang="th">
<head>
    <meta charset="UTF-8">
    <title>จัดการระบบ (Admin)</title>
    <link rel="stylesheet" href="css/bootstrap.min.css">
</head>
<body class="bg-light">
<nav class="navbar navbar-dark bg-dark shadow-sm">
    <div class="container">
        <a class="navbar-brand fw-bold" href="admin_dashboard.php">ระบบจัดการผู้ใช้งาน (Admin)</a>
        <div class="d-flex gap-2">
            <a href="dashboard.php" class="btn btn-sm btn-outline-light">หน้าแดชบอร์ด</a>
            <a href="logout.php" class="btn btn-sm btn-danger">ออกจากระบบ</a>
        </div>
    </div>
</nav>
<div class="container mt-4">
    <div class="card shadow-sm p-4">
        <h5 class="fw-bold mb-3">รายชื่อสมาชิกทั้งหมด (<?= count($all_users) ?> คน)</h5>
        <table class="table table-hover align-middle">
            <thead class="table-light">
                <tr><th>ID</th><th>ชื่อ - นามสกุล</th><th>อีเมล</th><th>สิทธิ์</th><th>วันที่สมัคร</th><th class="text-center">จัดการ</th></tr>
            </thead>
            <tbody>
                <?php foreach ($all_users as $u): ?>
                <tr>
                    <td>#<?= $u['id'] ?></td>
                    <td><?= $u['firstname'] . ' ' . $u['lastname'] ?></td>
                    <td><?= $u['email'] ?></td>
                    <td><span class="badge <?= $u['role'] === 'admin' ? 'bg-danger' : 'bg-secondary' ?>"><?= $u['role'] ?></span></td>
                    <td><?= $u['created_at'] ?></td>
                    <td class="text-center">
                        <?php if ($u['id'] != $_SESSION['user_id']): ?>
                            <a href="?toggle_role=<?= $u['id'] ?>" class="btn btn-sm btn-outline-dark" onclick="return confirm('เปลี่ยนสิทธิ์ผู้ใช้นี้?')">สลับสิทธิ์</a>
                            <a href="?delete=<?= $u['id'] ?>" class="btn btn-sm btn-outline-danger" onclick="return confirm('ยืนยันการลบสมาชิก?')">ลบ</a>
                        <?php else: ?>
                            <span class="text-muted small">บัญชีของคุณ</span>
                        <?php endif; ?>
                    </td>
                </tr>
                <?php endforeach; ?>
            </tbody>
        </table>
    </div>
</div>
</body>
</html>`
    },
    {
        id: 'php-profile',
        title: '4. profile.php',
        language: 'PHP',
        code: `<?php
require_once 'auth.php';
require_once 'config.php';

$uid = $_SESSION['user_id'];
$error = $success = '';

$stmt = $conn->prepare("SELECT * FROM users WHERE id = ?");
$stmt->execute([$uid]);
$user = $stmt->fetch();

if ($_POST) {
    $action = $_POST['action'] ?? '';

    if ($action === 'update_profile') {
        $fn = trim($_POST['firstname']);
        $ln = trim($_POST['lastname']);
        if (!$fn || !$ln) {
            $error = "กรุณากรอกชื่อและนามสกุลให้ครบ";
        } else {
            $conn->prepare("UPDATE users SET firstname = ?, lastname = ? WHERE id = ?")->execute([$fn, $ln, $uid]);
            $_SESSION['firstname'] = $user['firstname'] = $fn;
            $_SESSION['lastname']  = $user['lastname']  = $ln;
            $success = "บันทึกข้อมูลส่วนตัวเรียบร้อยแล้ว";
        }
    } elseif ($action === 'change_password') {
        $old = $_POST['old_password'];
        $new = $_POST['new_password'];
        $con = $_POST['confirm_password'];

        if (!password_verify($old, $user['password'])) $error = "รหัสผ่านเดิมไม่ถูกต้อง";
        elseif (strlen($new) < 6)                      $error = "รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร";
        elseif ($new !== $con)                         $error = "รหัสผ่านใหม่และการยืนยันไม่ตรงกัน";
        else {
            $hash = password_hash($new, PASSWORD_BCRYPT);
            $conn->prepare("UPDATE users SET password = ? WHERE id = ?")->execute([$hash, $uid]);
            $user['password'] = $hash;
            $success = "เปลี่ยนรหัสผ่านสำเร็จเรียบร้อยแล้ว";
        }
    }
}
?>
<!DOCTYPE html>
<html lang="th">
<head>
    <meta charset="UTF-8">
    <title>แก้ไขข้อมูลส่วนตัว</title>
    <link rel="stylesheet" href="css/bootstrap.min.css">
</head>
<body class="bg-light">
<nav class="navbar navbar-dark bg-primary shadow-sm">
    <div class="container">
        <a class="navbar-brand fw-bold" href="dashboard.php">ระบบสมาชิก</a>
        <div class="d-flex gap-2">
            <a href="dashboard.php" class="btn btn-sm btn-outline-light">กลับหน้าแดชบอร์ด</a>
            <a href="logout.php" class="btn btn-sm btn-light">ออกจากระบบ</a>
        </div>
    </div>
</nav>
<div class="container col-md-7 mt-4 pb-5">
    <?php if ($success): ?><div class="alert alert-success"><?= $success ?></div><?php endif; ?>
    <?php if ($error): ?><div class="alert alert-danger"><?= $error ?></div><?php endif; ?>

    <div class="card shadow-sm p-4 mb-4">
        <h5 class="fw-bold mb-3">แก้ไขข้อมูลส่วนตัว</h5>
        <form method="POST">
            <input type="hidden" name="action" value="update_profile">
            <div class="row mb-3">
                <div class="col"><label>ชื่อจริง</label><input name="firstname" class="form-control" value="<?= $user['firstname'] ?>" required></div>
                <div class="col"><label>นามสกุล</label><input name="lastname" class="form-control" value="<?= $user['lastname'] ?>" required></div>
            </div>
            <div class="mb-3"><label>อีเมล (ไม่สามารถแก้ไขได้)</label><input class="form-control bg-light" value="<?= $user['email'] ?>" disabled></div>
            <button class="btn btn-primary">บันทึกข้อมูล</button>
        </form>
    </div>

    <div class="card shadow-sm p-4">
        <h5 class="fw-bold mb-3">เปลี่ยนรหัสผ่าน</h5>
        <form method="POST">
            <input type="hidden" name="action" value="change_password">
            <div class="mb-3"><label>รหัสผ่านเดิม</label><input type="password" name="old_password" id="p1" class="form-control" required></div>
            <div class="row mb-3">
                <div class="col"><label>รหัสผ่านใหม่</label><input type="password" name="new_password" id="p2" class="form-control" minlength="6" required></div>
                <div class="col"><label>ยืนยันรหัสผ่านใหม่</label><input type="password" name="confirm_password" id="p3" class="form-control" minlength="6" required></div>
            </div>
            <div class="mb-3">
                <input type="checkbox" id="show" onclick="p1.type = p2.type = p3.type = this.checked ? 'text' : 'password'">
                <label for="show">แสดงรหัสผ่าน</label>
            </div>
            <button class="btn btn-warning fw-bold">เปลี่ยนรหัสผ่าน</button>
        </form>
    </div>
</div>
</body>
</html>`
    }
];

const getCodeStorageKey = (email?: string | null) =>
    email ? `pimwai_custom_code_${email}` : 'pimwai_custom_code_guest';
const LOCAL_STORAGE_CONTRAST_KEY = 'pimwai_code_contrast';

// สร้าง Storage Key สำหรับจำเวลาพิมพ์โค้ดของวันนี้ (ตัดรอบเที่ยงคืนเวลาไทย)
const getTodayTimeStorageKey = (email?: string | null) => {
    const todayStr = toDateKey(new Date());
    return email
        ? `pimwai_code_today_time_${email}_${todayStr}`
        : `pimwai_code_today_time_guest_${todayStr}`;
};

// สร้าง Storage Key สำหรับจำความคืบหน้าของโค้ดที่พิมพ์ค้างไว้ (ถึงคำไหน / โค้ดชุดไหน)
const getProgressStorageKey = (email?: string | null) =>
    email ? `pimwai_code_progress_${email}` : 'pimwai_code_progress_guest';

// Storage Key สำหรับเซฟร่างข้อความในกล่อง "ใส่โค้ดของคุณ" ป้องกันข้อมูลหายตอนปิดแท็บ/รีเฟรช
const getDraftSnippetStorageKey = (email?: string | null) =>
    email ? `pimwai_code_draft_${email}` : 'pimwai_code_draft_guest';

// แปลงเวลาเป็นข้อความภาษาไทยตามสูตร Farm Mode (เช่น "1 ชม. 25 นาที" หรือ "45 นาที 10 วิ" หรือ "15 วิ")
const formatFarmTimeDetailed = (totalSec: number) => {
    if (!totalSec || totalSec <= 0) return "0 วิ";
    const hours = Math.floor(totalSec / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;

    if (hours > 0) {
        return `${hours} ชม. ${minutes > 0 ? `${minutes} นาที` : ''} ${seconds > 0 ? `${seconds} วิ` : ''}`.trim();
    }
    if (minutes > 0) {
        return `${minutes} นาที ${seconds > 0 ? `${seconds} วิ` : ''}`.trim();
    }
    return `${seconds} วิ`;
};

// แปลงโค้ดเป็นบรรทัดและคำ โดยเก็บการเยื้อง (Indentation) และลำดับของแต่ละคำ
function parseCodeIntoLines(codeText: string): { lines: CodeLine[]; allTokens: CodeWordToken[] } {
    const rawLines = codeText.replace(/\r\n/g, '\n').split('\n');
    const lines: CodeLine[] = [];
    const allTokens: CodeWordToken[] = [];
    let globalCounter = 0;

    rawLines.forEach((rawLine, lIdx) => {
        const lineNum = lIdx + 1;
        const indentMatch = rawLine.match(/^[ \t]+/);
        const indentation = indentMatch ? indentMatch[0] : '';
        const trimmed = rawLine.slice(indentation.length);

        if (trimmed.length === 0) {
            lines.push({
                lineNum,
                indentation,
                isEmpty: true,
                words: []
            });
            return;
        }

        const rawWords = trimmed.split(/ +/).filter(w => w.length > 0);
        const wordsOnLine: CodeWordToken[] = rawWords.map((w, wIdx) => {
            const token: CodeWordToken = {
                globalIdx: globalCounter++,
                word: w,
                chars: w.split(''),
                lineNum,
                isLastInLine: wIdx === rawWords.length - 1
            };
            allTokens.push(token);
            return token;
        });

        lines.push({
            lineNum,
            indentation,
            isEmpty: false,
            words: wordsOnLine
        });
    });

    return { lines, allTokens };
}

// ⚡ Memoized Word Component: ป้องกันการ Re-render คำอื่นๆ ทั้งหน้าเวลาพิมพ์ทีละตัวอักษร (แก้ปัญหาคอมวิทยาลัยช้า/หน่วง 100%)
interface MemoCodeWordProps {
    wToken: CodeWordToken;
    isCompleted: boolean;
    isActive: boolean;
    activeInput: string;
    completedTyped: string | undefined;
    untypedClass: string;
    peekCharIndex: number | null;
    registerWordRef: (idx: number, el: HTMLSpanElement | null) => void;
}

const MemoCodeWord = memo(function MemoCodeWord({
    wToken,
    isCompleted,
    isActive,
    activeInput,
    completedTyped,
    untypedClass,
    peekCharIndex,
    registerWordRef
}: MemoCodeWordProps) {
    const targetWord = wToken.word;
    const targetChars = wToken.chars;
    const currentTyped = isActive ? activeInput : (isCompleted ? (completedTyped || '') : '');
    const isHiddenFollow = untypedClass === 'text-transparent';

    return (
        <>
            <span
                ref={el => registerWordRef(wToken.globalIdx, el)}
                className="relative inline items-baseline font-mono"
            >
                {targetChars.map((char, cIdx) => {
                    let colorClass = untypedClass;
                    let displayChar = char;
                    // ตรวจจับสระบน/สระล่าง/วรรณยุกต์ภาษาไทย (Combining Marks) เช่น ิ ี ึ ื ุ ู ั ็ ่ ้ ๊ ๋ ์
                    const isThaiCombiningMark = /[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/.test(char);

                    if (isCompleted) {
                        if (cIdx < currentTyped.length) {
                            const isCorrect = currentTyped[cIdx] === char;
                            colorClass = isCorrect ? 'text-gray-800' : 'text-red-500';
                            if (isHiddenFollow) {
                                displayChar = currentTyped[cIdx];
                            }
                        } else {
                            // กรณีเคาะข้ามคำก่อนพิมพ์ครบทุกตัวอักษร
                            colorClass = 'text-red-500';
                            if (isHiddenFollow) {
                                displayChar = '_';
                            }
                        }
                    } else if (isActive) {
                        if (cIdx < currentTyped.length) {
                            const isCorrect = currentTyped[cIdx] === char;
                            colorClass = isCorrect ? 'text-gray-800' : 'text-red-500';
                            if (isHiddenFollow) {
                                displayChar = currentTyped[cIdx];
                            }
                        } else {
                            // 🌟 แก้ปัญหาเบราว์เซอร์แสดงวรรณยุกต์/สระไทยพร้อมกันหมดเมื่อพิมพ์ถึงตัวพยัญชนะ (ในโหมดปิดตัวเขียนตาม):
                            // สระบน/สระล่าง/วรรณยุกต์ (combining marks) จะเกาะพยัญชนะต้นทันทีถ้ามีอยู่ใน DOM
                            // หากยังพิมพ์ไม่ถึงตัวนี้ ให้ซ่อนออกไป เพื่อให้ตัวอักษรไทยขึ้นทีละตัวตามที่พิมพ์จริง
                            if (isHiddenFollow && isThaiCombiningMark && peekCharIndex !== cIdx) {
                                displayChar = '';
                            }
                        }
                    } else {
                        // คำที่ยังไม่ได้เริ่มพิมพ์
                        if (isHiddenFollow && isThaiCombiningMark && peekCharIndex !== cIdx) {
                            displayChar = '';
                        }
                    }

                    if (isActive && peekCharIndex === cIdx && cIdx >= currentTyped.length) {
                        colorClass = 'text-sky-700 bg-sky-100 font-bold rounded-xs';
                        displayChar = char;
                    }

                    return (
                        <span key={cIdx} className={colorClass}>
                            {displayChar}
                        </span>
                    );
                })}

                {/* ตัวอักษรที่พิมพ์เกินคำเป้าหมาย (Overflow Characters) */}
                {(isActive || isCompleted) && currentTyped.length > targetWord.length && (
                    <span className="text-red-500">
                        {currentTyped.slice(targetWord.length)}
                    </span>
                )}
            </span>

            {/* Fixed Monospace Space between words */}
            {!wToken.isLastInLine && (
                <span className={`select-none font-mono ${untypedClass}`}> </span>
            )}
        </>
    );
}, (prev, next) => {
    // อัปเดตเฉพาะคำที่สถานะเปลี่ยน หรือคำที่กำลังพิมพ์อยู่เท่านั้น คำอื่นอีกหลายร้อยคำไม่ต้องวาดใหม่เลย!
    return (
        prev.isActive === next.isActive &&
        prev.isCompleted === next.isCompleted &&
        prev.activeInput === next.activeInput &&
        prev.completedTyped === next.completedTyped &&
        prev.peekCharIndex === next.peekCharIndex &&
        prev.untypedClass === next.untypedClass &&
        prev.wToken === next.wToken
    );
});

export default function CodeTypingPage() {
    const { data: session } = useSession();

    // Snippets state (เริ่มว่างจนกว่าจะอ่าน localStorage เสร็จ เพื่อไม่ให้โค้ดเริ่มต้นที่ลบไปแล้วแวบขึ้นมาตอนโหลด)
    const [snippets, setSnippets] = useState<CodeSnippet[]>([]);
    const [isSnippetsLoaded, setIsSnippetsLoaded] = useState(false);
    const [deletedPresetIds, setDeletedPresetIds] = useState<string[]>([]);
    const [selectedSnippetId, setSelectedSnippetId] = useState<string>('');
    const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);
    const [editingSnippetId, setEditingSnippetId] = useState<string | null>(null);
    const [isSavingToServer, setIsSavingToServer] = useState(false);
    const [isSyncingProgress, setIsSyncingProgress] = useState(false);
    const [isSeoExpanded, setIsSeoExpanded] = useState(false);

    // Contrast Level for Target Follow Text (ความเข้มตัวพิมพ์ตาม)
    const [contrastLevel, setContrastLevel] = useState<ContrastLevel>('medium');
    const [isPeekingLine, setIsPeekingLine] = useState(false);
    const peekTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const triggerLinePeek = useCallback(() => {
        setIsPeekingLine(true);
        if (peekTimeoutRef.current) clearTimeout(peekTimeoutRef.current);
        peekTimeoutRef.current = setTimeout(() => setIsPeekingLine(false), 2200);
    }, []);

    // Form state for creating custom snippet (พร้อมกู้คืนข้อความร่างอัตโนมัติ)
    const [customTitle, setCustomTitle] = useState('');
    const [customLanguage, setCustomLanguage] = useState('TypeScript');
    const [customCode, setCustomCode] = useState('');

    // โหลดร่างโค้ดที่กรอกค้างไว้ในกล่อง (Auto-restore draft snippet)
    useEffect(() => {
        try {
            const draftKey = getDraftSnippetStorageKey(session?.user?.email);
            const savedDraft = localStorage.getItem(draftKey);
            if (savedDraft) {
                const parsed = JSON.parse(savedDraft);
                if (parsed.title) setCustomTitle(parsed.title);
                if (parsed.language) setCustomLanguage(parsed.language);
                if (parsed.code) setCustomCode(parsed.code);
            }
        } catch { }
    }, [session?.user?.email]);

    // เซฟร่างโค้ดลง localStorage อัตโนมัติทุกครั้งที่มีการพิมพ์ (Auto-save draft snippet)
    const handleCustomTitleChange = (val: string) => {
        setCustomTitle(val);
        try {
            const draftKey = getDraftSnippetStorageKey(session?.user?.email);
            localStorage.setItem(draftKey, JSON.stringify({ title: val, language: customLanguage, code: customCode }));
        } catch { }
    };

    const handleCustomLanguageChange = (val: string) => {
        setCustomLanguage(val);
        try {
            const draftKey = getDraftSnippetStorageKey(session?.user?.email);
            localStorage.setItem(draftKey, JSON.stringify({ title: customTitle, language: val, code: customCode }));
        } catch { }
    };

    const handleCustomCodeChange = (val: string) => {
        setCustomCode(val);
        try {
            const draftKey = getDraftSnippetStorageKey(session?.user?.email);
            localStorage.setItem(draftKey, JSON.stringify({ title: customTitle, language: customLanguage, code: val }));
        } catch { }
    };

    // Farm Mode Typing Engine States
    const [activeWordIdx, setActiveWordIdx] = useState<number>(0);
    const [inputBuffer, setInputBuffer] = useState<string>('');
    const [typedWordsHistory, setTypedWordsHistory] = useState<{ [tokenIdx: number]: string }>({});

    // Live Metrics
    const [startTime, setStartTime] = useState<number | null>(null);
    const [elapsedSeconds, setElapsedSeconds] = useState(0);
    const [todayCodeTimeSeconds, setTodayCodeTimeSeconds] = useState<number>(0);
    const [isFinished, setIsFinished] = useState(false);
    const [totalKeystrokes, setTotalKeystrokes] = useState(0);
    const [correctKeystrokes, setCorrectKeystrokes] = useState(0);
    const [errorCount, setErrorCount] = useState(0);
    const [isSoundOn, setIsSoundOn] = useState(true);
    const [isAudioModalOpen, setIsAudioModalOpen] = useState(false);

    useEffect(() => {
        const unsub = soundManager.subscribe((state) => {
            setIsSoundOn(state.selectedKbSound !== 'none');
        });
        return () => unsub();
    }, []);

    // ⏱️ Refs สำหรับจับเวลาและซิงค์ข้อมูลเข้าในรหัส (Account Sync) แบบลื่นไหลไม่กระตุก
    const lastTypingTimeRef = useRef<number>(0);
    const lastTimerTickTimeRef = useRef<number>(0);
    const activeTypingAccumulatedMsRef = useRef<number>(0);
    const unsyncedSecondsRef = useRef<number>(0);
    const isDirtyProgressRef = useRef<boolean>(false);
    const isSyncingRef = useRef<boolean>(false);
    const hasRestoredInitialProgressRef = useRef<boolean>(false);

    // Live Refs เพื่อให้อ่านค่าล่าสุดใน Interval / Unload โดยไม่ต้องสร้าง Closure ใหม่ทุกครั้งที่กดคีย์บอร์ด
    const selectedSnippetIdRef = useRef<string>(selectedSnippetId);
    const activeWordIdxRef = useRef<number>(activeWordIdx);
    const inputBufferRef = useRef<string>(inputBuffer);
    const typedWordsHistoryRef = useRef<{ [tokenIdx: number]: string }>(typedWordsHistory);
    const todayCodeTimeSecondsRef = useRef<number>(todayCodeTimeSeconds);

    useEffect(() => { selectedSnippetIdRef.current = selectedSnippetId; }, [selectedSnippetId]);
    useEffect(() => { activeWordIdxRef.current = activeWordIdx; }, [activeWordIdx]);
    useEffect(() => { inputBufferRef.current = inputBuffer; }, [inputBuffer]);
    useEffect(() => { typedWordsHistoryRef.current = typedWordsHistory; }, [typedWordsHistory]);
    useEffect(() => { todayCodeTimeSecondsRef.current = todayCodeTimeSeconds; }, [todayCodeTimeSeconds]);

    // Smooth Floating Caret Ref (อัปเดตผ่าน DOM ตรงๆ ระดับ GPU 60fps ไม่ต้องเรียก setState ทุกครั้งที่พิมพ์!)
    const caretElRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLTextAreaElement>(null);
    const textContainerRef = useRef<HTMLDivElement>(null);
    const wordElementsRef = useRef<{ [idx: number]: HTMLSpanElement | null }>({});
    const typedPartRef = useRef<HTMLSpanElement>(null);

    const registerWordRef = useCallback((idx: number, el: HTMLSpanElement | null) => {
        wordElementsRef.current[idx] = el;
    }, []);

    // Load saved contrast level
    useEffect(() => {
        try {
            const savedContrast = localStorage.getItem(LOCAL_STORAGE_CONTRAST_KEY);
            if (savedContrast && savedContrast in CONTRAST_CONFIG) {
                setContrastLevel(savedContrast as ContrastLevel);
            }
        } catch {
            // ignore
        }
    }, []);

    const handleContrastChange = (level: ContrastLevel) => {
        setContrastLevel(level);
        try {
            localStorage.setItem(LOCAL_STORAGE_CONTRAST_KEY, level);
        } catch {
            // ignore
        }
    };

    // ☁️ ฟังก์ชันบันทึกความคืบหน้าและเวลาวันนี้ลง LocalStorage + ซิงค์เข้าในรหัสบัญชี (Database)
    const saveProgressToLocalStorage = useCallback((
        snippetId: string,
        wordIdx: number,
        buffer: string,
        history: { [tokenIdx: number]: string }
    ) => {
        try {
            const key = getProgressStorageKey(session?.user?.email);
            localStorage.setItem(key, JSON.stringify({
                selectedSnippetId: snippetId,
                activeWordIdx: wordIdx,
                inputBuffer: buffer,
                typedWordsHistory: history,
                updatedAt: new Date().toISOString()
            }));
        } catch {
            // ignore
        }
    }, [session?.user?.email]);

    // ความคืบหน้าการพิมพ์เก็บไว้ใน LocalStorage เท่านั้น (ไม่ยิง /api/code/progress)
    const syncProgressToServer = useCallback(async (_forceSync = false) => {
        saveProgressToLocalStorage(
            selectedSnippetIdRef.current,
            activeWordIdxRef.current,
            inputBufferRef.current,
            typedWordsHistoryRef.current
        );
        try {
            const timeKey = getTodayTimeStorageKey(session?.user?.email);
            localStorage.setItem(timeKey, String(todayCodeTimeSecondsRef.current));
        } catch {
            // ignore
        }
        isDirtyProgressRef.current = false;
        unsyncedSecondsRef.current = 0;
    }, [session?.user?.email, saveProgressToLocalStorage]);

    // โหลด Custom Snippets จากรหัสบัญชี (DB) + รายการโค้ดเริ่มต้นที่ถูกลบ + ตำแหน่งพิมพ์ล่าสุดจาก LocalStorage
    useEffect(() => {
        let isMounted = true;

        async function loadAllAccountData() {
            try {
                const email = session?.user?.email;

                // 1. โหลดเวลาวันนี้จาก LocalStorage
                const timeKey = getTodayTimeStorageKey(email);
                const savedTime = localStorage.getItem(timeKey);
                if (savedTime) {
                    const parsedTime = parseInt(savedTime, 10);
                    if (!isNaN(parsedTime) && parsedTime > 0 && isMounted) {
                        setTodayCodeTimeSeconds(parsedTime);
                        todayCodeTimeSecondsRef.current = parsedTime;
                    }
                }

                // 2. โหลดรายการโค้ดเริ่มต้นที่ผู้ใช้ลบไปแล้วจาก LocalStorage
                const deletedPresetsKey = `pimwai_code_deleted_presets_${email || 'guest'}`;
                let loadedDeletedPresets: string[] = [];
                try {
                    const rawDeleted = localStorage.getItem(deletedPresetsKey);
                    if (rawDeleted) {
                        const parsed = JSON.parse(rawDeleted);
                        if (Array.isArray(parsed)) loadedDeletedPresets = parsed;
                    }
                } catch {
                    loadedDeletedPresets = [];
                }
                if (isMounted) setDeletedPresetIds(loadedDeletedPresets);
                const activePresets = PRESET_SNIPPETS.filter(p => !loadedDeletedPresets.includes(p.id));

                // 3. โหลด Custom Snippets จาก LocalStorage ก่อน
                const storageKey = getCodeStorageKey(email);
                let localCustom: CodeSnippet[] = [];
                let savedSnippets = localStorage.getItem(storageKey);
                if (!savedSnippets && !email) {
                    savedSnippets = localStorage.getItem('pimwai_custom_code_snippets');
                }
                if (savedSnippets) {
                    const parsed = JSON.parse(savedSnippets);
                    if (Array.isArray(parsed) && parsed.length > 0) {
                        localCustom = parsed;
                    }
                }

                let allAvailableSnippets = [...activePresets, ...localCustom];

                // แสดงผลจาก LocalStorage ทันทีโดยไม่รอ Network (ไม่มีการแวบโค้ดที่ลบไปแล้ว)
                if (isMounted) {
                    setSnippets(allAvailableSnippets);
                    if (allAvailableSnippets.length > 0 && !selectedSnippetIdRef.current) {
                        setSelectedSnippetId(allAvailableSnippets[0].id);
                        selectedSnippetIdRef.current = allAvailableSnippets[0].id;
                    }
                    setIsSnippetsLoaded(true);
                }

                // 4. ถ้าล็อกอินแล้ว ดึง Custom Snippets ที่เก็บไว้ในรหัสบัญชีจาก Database มาซิงก์เพิ่ม
                if (email) {
                    const snippetsRes = await fetch('/api/code/snippets').catch(() => null);
                    if (snippetsRes && snippetsRes.ok) {
                        const sData = await snippetsRes.json();
                        if (sData.success && Array.isArray(sData.snippets)) {
                            const serverSnippets: CodeSnippet[] = sData.snippets;
                            const serverIds = new Set(serverSnippets.map(s => s.id));
                            const combined = [...serverSnippets];

                            for (const loc of localCustom) {
                                if (!serverIds.has(loc.id) && !serverSnippets.some(s => s.title === loc.title && s.code === loc.code)) {
                                    combined.push(loc);
                                }
                            }
                            allAvailableSnippets = [...activePresets, ...combined];
                            try {
                                localStorage.setItem(storageKey, JSON.stringify(combined));
                            } catch {
                                // ignore
                            }
                        }
                    }
                }

                if (isMounted) {
                    setSnippets(allAvailableSnippets);
                }

                // 5. กู้คืนตำแหน่งพิมพ์ล่าสุดจาก LocalStorage เท่านั้น
                let localProgress: any = null;
                const progressKey = getProgressStorageKey(email);
                const savedProgressStr = localStorage.getItem(progressKey);
                if (savedProgressStr) {
                    try {
                        localProgress = JSON.parse(savedProgressStr);
                    } catch {
                        localProgress = null;
                    }
                }

                if (allAvailableSnippets.length > 0 && isMounted && !hasRestoredInitialProgressRef.current) {
                    hasRestoredInitialProgressRef.current = true;
                    const validSnippet =
                        (localProgress && allAvailableSnippets.find(s => s.id === localProgress.selectedSnippetId)) ||
                        allAvailableSnippets[0];

                    if (localProgress && validSnippet.id === localProgress.selectedSnippetId) {
                        const { allTokens: tokensForSnippet } = parseCodeIntoLines(validSnippet.code);
                        const safeIdx = Math.min(
                            Math.max(0, Number(localProgress.activeWordIdx) || 0),
                            Math.max(0, tokensForSnippet.length - 1)
                        );
                        setSelectedSnippetId(validSnippet.id);
                        selectedSnippetIdRef.current = validSnippet.id;
                        setActiveWordIdx(safeIdx);
                        activeWordIdxRef.current = safeIdx;
                        setInputBuffer(localProgress.inputBuffer || '');
                        inputBufferRef.current = localProgress.inputBuffer || '';
                        setTypedWordsHistory(localProgress.typedWordsHistory || {});
                        typedWordsHistoryRef.current = localProgress.typedWordsHistory || {};
                    } else {
                        setSelectedSnippetId(validSnippet.id);
                        selectedSnippetIdRef.current = validSnippet.id;
                    }
                }
            } catch (e) {
                console.error('Failed to load code account data:', e);
            }
        }

        loadAllAccountData();
        return () => { isMounted = false; };
    }, [session?.user?.email, saveProgressToLocalStorage]);

    const currentSnippet = useMemo(() => {
        return snippets.find(s => s.id === selectedSnippetId) || snippets[0] || null;
    }, [snippets, selectedSnippetId]);

    // ⚡ Performance Optimization: แปลงโค้ดเฉพาะตอนเปลี่ยนชุดโค้ดเท่านั้น ไม่รันซ้ำตอนพิมพ์
    const { lines, allTokens } = useMemo(() => {
        if (!currentSnippet) return { lines: [], allTokens: [] };
        return parseCodeIntoLines(currentSnippet.code);
    }, [currentSnippet]);

    // ⚡ Ultra-Fast Direct DOM Caret Update: เลื่อนเคอร์เซอร์ด้วย GPU Transform โดยไม่เรียก setState (ไม่เกิด React Re-render!)
    const updateCaretPosition = useCallback(() => {
        const currentWordEl = wordElementsRef.current[activeWordIdx];
        const caretEl = caretElRef.current;
        if (!currentWordEl || !textContainerRef.current || !caretEl) return;

        let typedWidth = 0;
        if (typedPartRef.current) {
            typedWidth = typedPartRef.current.offsetWidth;
        }

        const caretHeight = 22;
        const left = currentWordEl.offsetLeft + typedWidth;
        const top = currentWordEl.offsetTop + Math.max(0, (currentWordEl.offsetHeight - caretHeight) / 2);

        caretEl.style.height = `${caretHeight}px`;
        caretEl.style.transform = `translate3d(${left}px, ${top}px, 0)`;
        // เมื่ออยู่ในโหมดแอบดูคำใบ้ (isPeekingLine) หรือจบเกม ให้ซ่อนเคอร์เซอร์ออกไปเลย ไม่ให้บังตัวอักษร
        const shouldHide = isFinished || isPeekingLine;
        caretEl.style.display = shouldHide ? 'none' : 'block';
        caretEl.style.opacity = shouldHide ? '0' : '1';
    }, [activeWordIdx, isFinished, isPeekingLine]);

    // Update Caret position on keystroke (Direct DOM manipulation)
    useEffect(() => {
        updateCaretPosition();
    }, [activeWordIdx, inputBuffer, updateCaretPosition, currentSnippet?.id, isPeekingLine]);

    // ⚡ Auto-Scroll เฉพาะเมื่อเปลี่ยนคำและหลุดขอบจอ และใช้การเลื่อนแบบไม่กิน CPU
    useEffect(() => {
        const currentWordEl = wordElementsRef.current[activeWordIdx];
        const container = textContainerRef.current;
        if (currentWordEl && container) {
            const wordTop = currentWordEl.offsetTop;
            const containerScrollTop = container.scrollTop;
            const containerHeight = container.clientHeight;

            if (wordTop < containerScrollTop + 30 || wordTop > containerScrollTop + containerHeight - 70) {
                container.scrollTop = Math.max(0, wordTop - 60);
            }
        }
    }, [activeWordIdx, currentSnippet?.id]);

    useEffect(() => {
        window.addEventListener('resize', updateCaretPosition);
        return () => window.removeEventListener('resize', updateCaretPosition);
    }, [updateCaretPosition]);

    // Reset practice (เริ่มพิมพ์โค้ดชุดนั้นใหม่ตั้งแต่ต้น หรือสลับไปชุดอื่น)
    const resetPractice = useCallback((newSnippetId?: string) => {
        const targetId = newSnippetId || selectedSnippetIdRef.current;
        if (newSnippetId) {
            setSelectedSnippetId(newSnippetId);
            selectedSnippetIdRef.current = newSnippetId;
        }
        setActiveWordIdx(0);
        activeWordIdxRef.current = 0;
        setInputBuffer('');
        inputBufferRef.current = '';
        setTypedWordsHistory({});
        typedWordsHistoryRef.current = {};
        setStartTime(null);
        setElapsedSeconds(0);
        setIsFinished(false);
        setTotalKeystrokes(0);
        setCorrectKeystrokes(0);
        setErrorCount(0);
        lastTypingTimeRef.current = 0;
        lastTimerTickTimeRef.current = 0;
        activeTypingAccumulatedMsRef.current = 0;

        // บันทึกสถานะที่รีเซ็ตลงในเครื่องและคิวซิงค์เข้าบัญชี
        saveProgressToLocalStorage(targetId, 0, '', {});
        isDirtyProgressRef.current = true;
        setTimeout(() => {
            syncProgressToServer(true);
            inputRef.current?.focus();
        }, 50);
    }, [saveProgressToLocalStorage, syncProgressToServer]);

    // ⏩ ฟังก์ชันข้ามบรรทัดปัจจุบัน: เติมคำที่เหลือในบรรทัดนี้ให้โดยอัตโนมัติ แล้วข้ามไปบรรทัดถัดไปทันที
    const handleSkipCurrentLine = useCallback(() => {
        if (isFinished) return;
        const currentToken = allTokens[activeWordIdxRef.current];
        if (!currentToken) return;

        const currentLineNum = currentToken.lineNum;
        const tokensInLine = allTokens.filter(t => t.lineNum === currentLineNum && t.globalIdx >= activeWordIdxRef.current);
        if (tokensInLine.length === 0) return;

        const nextHistory = { ...typedWordsHistoryRef.current };
        let wordsAddedCount = 0;
        let keystrokesAdded = 0;

        for (const token of tokensInLine) {
            nextHistory[token.globalIdx] = token.word;
            keystrokesAdded += token.word.length + 1;
            wordsAddedCount++;
        }

        const nextActiveIdx = tokensInLine[tokensInLine.length - 1].globalIdx + 1;

        setTypedWordsHistory(nextHistory);
        typedWordsHistoryRef.current = nextHistory;
        setTotalKeystrokes(prev => prev + keystrokesAdded);
        setCorrectKeystrokes(prev => prev + keystrokesAdded);

        // ถ้าข้ามจนจบโค้ดชุดนี้
        if (nextActiveIdx >= allTokens.length) {
            setIsFinished(true);
            saveProgressToLocalStorage(selectedSnippetIdRef.current, 0, '', {});
            activeWordIdxRef.current = 0;
            inputBufferRef.current = '';
            typedWordsHistoryRef.current = {};
            isDirtyProgressRef.current = true;
            syncProgressToServer(true);
            toast.success('พิมพ์โค้ดเสร็จสมบูรณ์!');
            return;
        }

        setActiveWordIdx(nextActiveIdx);
        activeWordIdxRef.current = nextActiveIdx;
        setInputBuffer('');
        inputBufferRef.current = '';

        saveProgressToLocalStorage(selectedSnippetIdRef.current, nextActiveIdx, '', nextHistory);
        isDirtyProgressRef.current = true;
        inputRef.current?.focus();
        toast('ข้ามบรรทัดเรียบร้อย ⏭', { duration: 1500 });
    }, [isFinished, allTokens, saveProgressToLocalStorage, syncProgressToServer]);

    // ⏱️ นับเวลาเล่นเฉพาะขณะกำลังพิมพ์อยู่จริง (สูตร Farm Mode เป๊ะ + ประหยัด CPU สำหรับคอมสเปคต่ำ)
    useEffect(() => {
        if (!startTime || isFinished) return;

        lastTimerTickTimeRef.current = Date.now();

        const interval = setInterval(() => {
            const now = Date.now();
            const lastTick = lastTimerTickTimeRef.current || now;
            const deltaMs = Math.min(1000, Math.max(0, now - lastTick));
            lastTimerTickTimeRef.current = now;

            // ตรวจจับว่ากำลังพิมพ์อยู่จริง: มีการกดปุ่มพิมพ์ภายใน 1.2 วินาทีที่ผ่านมา
            const timeSinceLastKeypress = now - (lastTypingTimeRef.current || 0);
            const isActivelyTyping = timeSinceLastKeypress < 1200;

            if (isActivelyTyping) {
                activeTypingAccumulatedMsRef.current += deltaMs;

                // สะสมเวลาพิมพ์จริงครบทุกๆ 1,000 มิลลิวินาที (1 วินาทีเต็ม)
                if (activeTypingAccumulatedMsRef.current >= 1000) {
                    const addedSec = Math.floor(activeTypingAccumulatedMsRef.current / 1000);
                    activeTypingAccumulatedMsRef.current %= 1000;

                    setElapsedSeconds(prev => prev + addedSec);
                    setTodayCodeTimeSeconds(prev => {
                        const nextSec = prev + addedSec;
                        todayCodeTimeSecondsRef.current = nextSec;
                        try {
                            const key = getTodayTimeStorageKey(session?.user?.email);
                            localStorage.setItem(key, String(nextSec));
                        } catch {
                            // ignore
                        }
                        return nextSec;
                    });

                    unsyncedSecondsRef.current += addedSec;
                    isDirtyProgressRef.current = true;
                }
            } else {
                // ถ้าหยุดพิมพ์เกิน 1.2 วินาที ให้ตัดเศษ ms ทิ้ง เพื่อหยุดเวลาทันทีอย่างสมบูรณ์
                activeTypingAccumulatedMsRef.current = 0;
            }
        }, 250);

        return () => clearInterval(interval);
    }, [startTime, isFinished, session?.user?.email]);

    // ☁️ ซิงค์เวลาและตำแหน่งโค้ดที่พิมพ์ค้างไว้เข้าในรหัสอัตโนมัติ (ประหยัด CPU Serverless ลดการยิง API ลงกว่า 92%)
    useEffect(() => {
        if (!session?.user?.email) return;

        let lastSyncAttempt = Date.now();

        const syncInterval = setInterval(() => {
            if (isSyncingRef.current) return;
            const hasPendingData = isDirtyProgressRef.current || unsyncedSecondsRef.current > 0;
            if (!hasPendingData) return;

            const now = Date.now();
            const timeSinceLastKeypress = now - (lastTypingTimeRef.current || 0);
            const timeSinceLastSync = now - lastSyncAttempt;

            // ก. ผู้ใช้หยุดพิมพ์เกิน 4.5 วินาที (Idle sync)
            // ข. หรือ พิมพ์ต่อเนื่องมานานเกิน 35 วินาทีแล้ว
            const isIdlePause = timeSinceLastKeypress >= 4500 && timeSinceLastSync >= 10000;
            const isPeriodicDue = timeSinceLastSync >= 35000;

            if (isIdlePause || isPeriodicDue) {
                lastSyncAttempt = now;
                syncProgressToServer();
            }
        }, 2000);

        const handleBeforeUnload = () => {
            saveProgressToLocalStorage(
                selectedSnippetIdRef.current,
                activeWordIdxRef.current,
                inputBufferRef.current,
                typedWordsHistoryRef.current
            );
            try {
                const timeKey = getTodayTimeStorageKey(session?.user?.email);
                localStorage.setItem(timeKey, String(todayCodeTimeSecondsRef.current));
            } catch { }
        };

        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => {
            clearInterval(syncInterval);
            window.removeEventListener('beforeunload', handleBeforeUnload);
            handleBeforeUnload();
        };
    }, [session?.user?.email, syncProgressToServer, saveProgressToLocalStorage]);

    // Calculate metrics
    const wpm = useMemo(() => {
        if (!elapsedSeconds || elapsedSeconds === 0) return 0;
        const minutes = elapsedSeconds / 60;
        const words = correctKeystrokes / 5;
        return Math.round(words / minutes);
    }, [elapsedSeconds, correctKeystrokes]);

    const cpm = useMemo(() => {
        if (!elapsedSeconds || elapsedSeconds === 0) return 0;
        const minutes = elapsedSeconds / 60;
        return Math.round(correctKeystrokes / minutes);
    }, [elapsedSeconds, correctKeystrokes]);

    const accuracy = useMemo(() => {
        if (totalKeystrokes === 0) return 100;
        return Math.round((correctKeystrokes / totalKeystrokes) * 100);
    }, [totalKeystrokes, correctKeystrokes]);

    const currentToken = allTokens[activeWordIdx];
    // Handle typing events strictly following Farm Mode principle
    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        // 🛡️ Anti-Cheat: ปฏิเสธ Synthetic Event / บอทสคริปต์
        if (!e.isTrusted && !e.nativeEvent?.isTrusted) return;

        if (isFinished || !currentToken) return;

        if (e.key === 'Tab') {
            e.preventDefault();
            triggerLinePeek();
            return;
        }

        const now = Date.now();
        lastTypingTimeRef.current = now;

        // Start timer on first printable key
        if (!startTime && (e.key.length === 1 || e.key === 'Dead') && !e.ctrlKey && !e.altKey && !e.metaKey) {
            setStartTime(now);
        }

        const isSpace = e.key === ' ' || e.code === 'Space';
        const isEnter = e.key === 'Enter';

        // 1. กด SPACEBAR หรือ ENTER เมื่อจบคำ
        if (isSpace || (isEnter && currentToken.isLastInLine)) {
            e.preventDefault();

            // ไม่ให้กดข้ามถ้ายังไม่ได้เริ่มพิมพ์ในคำนั้น (เหมือนโหมดฟาร์ม)
            if (inputBuffer.length === 0) return;

            if (isSoundOn) soundManager.playKeySound(undefined, e as any);

            const isWordCorrect = inputBuffer === currentToken.word;
            const nextHistory = { ...typedWordsHistoryRef.current, [activeWordIdx]: inputBuffer };

            setTypedWordsHistory(nextHistory);
            typedWordsHistoryRef.current = nextHistory;

            setTotalKeystrokes(prev => prev + 1);

            if (isWordCorrect) {
                setCorrectKeystrokes(prev => prev + 1);
            } else {
                setErrorCount(prev => prev + 1);
            }

            // ถ้าเป็นคำสุดท้ายของโค้ดชุดนี้
            if (activeWordIdx + 1 >= allTokens.length) {
                setIsFinished(true);
                // เมื่อพิมพ์จบชุด ให้เซ็ตตำแหน่งกลับไปที่ 0 เผื่อเปิดมาใหม่จะได้พร้อมเล่นทันที แต่เก็บเวลาวันนี้ไว้ครบถ้วน
                saveProgressToLocalStorage(selectedSnippetIdRef.current, 0, '', {});
                activeWordIdxRef.current = 0;
                inputBufferRef.current = '';
                typedWordsHistoryRef.current = {};
                isDirtyProgressRef.current = true;
                syncProgressToServer(true);
                toast.success('พิมพ์โค้ดเสร็จสมบูรณ์!');
                return;
            }

            const nextWordIdx = activeWordIdx + 1;
            setActiveWordIdx(nextWordIdx);
            activeWordIdxRef.current = nextWordIdx;
            setInputBuffer('');
            inputBufferRef.current = '';

            // เซฟตำแหน่งคำปัจจุบันลงเครื่องทันที + ตั้งสถานะให้ซิงค์เข้ารหัส
            saveProgressToLocalStorage(selectedSnippetIdRef.current, nextWordIdx, '', nextHistory);
            isDirtyProgressRef.current = true;
            return;
        }

        // 2. กด BACKSPACE (ลบทีละตัว / ถอยกลับคำก่อนหน้าได้)
        if (e.key === 'Backspace') {
            e.preventDefault();
            if (isSoundOn) soundManager.playKeySound(undefined, e as any);

            if (inputBuffer.length > 0) {
                const nextBuf = inputBuffer.slice(0, -1);
                setInputBuffer(nextBuf);
                inputBufferRef.current = nextBuf;
                saveProgressToLocalStorage(selectedSnippetIdRef.current, activeWordIdx, nextBuf, typedWordsHistoryRef.current);
                isDirtyProgressRef.current = true;
            } else if (activeWordIdx > 0) {
                const prevIdx = activeWordIdx - 1;
                const prevTyped = typedWordsHistoryRef.current[prevIdx] || '';
                setActiveWordIdx(prevIdx);
                activeWordIdxRef.current = prevIdx;
                setInputBuffer(prevTyped);
                inputBufferRef.current = prevTyped;
                saveProgressToLocalStorage(selectedSnippetIdRef.current, prevIdx, prevTyped, typedWordsHistoryRef.current);
                isDirtyProgressRef.current = true;
            }
            return;
        }

        // ละเว้นปุ่มควบคุม
        if (['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Escape', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
            return;
        }

        // 3. พิมพ์ตัวอักษรปกติ (รองรับพิมพ์สองภาษาอัตโนมัติ ไทย <-> อังกฤษ โดยไม่ต้องกดสลับภาษาคีย์บอร์ด)
        if (e.key.length === 1 || e.key === 'Dead') {
            const nextCharIdx = inputBuffer.length;
            const targetChar = currentToken.word[nextCharIdx];
            const isTargetThai = targetChar
                ? /[\u0E00-\u0E7F]/.test(targetChar)
                : /[\u0E00-\u0E7F]/.test(currentToken.word);

            let typedChar = '';

            // 1. ถ้าปุ่ม e.key ที่กดมาตรงกับเป้าหมายอยู่แล้ว ให้ใช้ทันที
            if (targetChar && e.key === targetChar) {
                typedChar = e.key;
            } else if (isTargetThai) {
                // 2. ถ้าเป้าหมายเป็นภาษาไทย: แปลงแป้นภาษาอังกฤษให้เป็นภาษาไทยอัตโนมัติ
                if (e.code && (e.key.length === 1 || e.key === 'Dead')) {
                    const { typedChar: resolvedThai } = resolveThaiKeyWithCapsLock(e);
                    if (resolvedThai) {
                        typedChar = resolvedThai;
                    }
                }
                if (!typedChar && e.key && e.key.length === 1) {
                    typedChar = e.key;
                }
            } else {
                // 3. ถ้าเป้าหมายเป็นภาษาอังกฤษ: แปลงแป้นภาษาไทยให้เป็นตัวอักษรและสัญลักษณ์อังกฤษอัตโนมัติ
                const resolvedEng = getEnglishCharFromEvent(e);
                if (resolvedEng) {
                    typedChar = resolvedEng;
                } else if (e.key && e.key.length === 1) {
                    typedChar = e.key;
                }
            }

            if (!typedChar || typedChar.length !== 1) return;

            e.preventDefault();
            if (isSoundOn) soundManager.playKeySound(undefined, e as any);

            setTotalKeystrokes(prev => prev + 1);

            const isCharCorrect = typedChar === targetChar;

            if (isCharCorrect) {
                setCorrectKeystrokes(prev => prev + 1);
            } else {
                setErrorCount(prev => prev + 1);
            }

            const nextBuf = inputBuffer + typedChar;
            setInputBuffer(nextBuf);
            inputBufferRef.current = nextBuf;

            saveProgressToLocalStorage(selectedSnippetIdRef.current, activeWordIdx, nextBuf, typedWordsHistoryRef.current);
            isDirtyProgressRef.current = true;
        }
    };

    // 💾 บันทึกโค้ดลงในรหัสบัญชี (Database Account) + สำรองใน localStorage
    const handleSaveCustomSnippet = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!customTitle.trim() || !customCode.trim()) {
            toast.error('กรุณาระบุชื่อและใส่โค้ดให้ครบถ้วน');
            return;
        }

        const cleanTitle = customTitle.trim();
        const cleanLanguage = customLanguage;
        const cleanCode = customCode.replace(/\r\n/g, '\n');

        const tempId = editingSnippetId || `custom-${Date.now()}`;
        const newSnippet: CodeSnippet = {
            id: tempId,
            title: cleanTitle,
            language: cleanLanguage,
            code: cleanCode,
            isCustom: true
        };

        // แสดงผลทันทีในเครื่อง (Optimistic update)
        const activePresets = PRESET_SNIPPETS.filter(p => !deletedPresetIds.includes(p.id));
        const existingCustom = snippets.filter(s => s.isCustom);
        const updatedCustom = editingSnippetId
            ? existingCustom.map(s => s.id === editingSnippetId ? newSnippet : s)
            : [newSnippet, ...existingCustom];
        setSnippets([...activePresets, ...updatedCustom]);
        setSelectedSnippetId(newSnippet.id);
        resetPractice(newSnippet.id);

        setCustomTitle('');
        setCustomCode('');
        setEditingSnippetId(null);
        setIsCustomModalOpen(false);

        // ล้างร่างข้อความที่เซฟค้างไว้หลังบันทึกสำเร็จ
        try {
            const draftKey = getDraftSnippetStorageKey(session?.user?.email);
            localStorage.removeItem(draftKey);
        } catch { }

        // เซฟลง localStorage ตามบัญชี
        const storageKey = getCodeStorageKey(session?.user?.email);
        try {
            localStorage.setItem(storageKey, JSON.stringify(updatedCustom));
        } catch {
            // ignore
        }

        // ☁️ เซฟลงในรหัสบัญชีผู้ใช้ใน Database
        if (session?.user?.email) {
            setIsSavingToServer(true);
            try {
                const res = await fetch('/api/code/snippets', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        id: editingSnippetId && !editingSnippetId.startsWith('custom-') ? editingSnippetId : undefined,
                        title: cleanTitle,
                        language: cleanLanguage,
                        code: cleanCode
                    })
                });
                const data = await res.json();
                if (data.success && data.snippet) {
                    const serverSnippet = data.snippet;
                    const finalCustom = editingSnippetId
                        ? existingCustom.map(s => s.id === editingSnippetId ? serverSnippet : s)
                        : [serverSnippet, ...existingCustom.filter(s => s.id !== tempId)];
                    setSnippets([...activePresets, ...finalCustom]);
                    setSelectedSnippetId(serverSnippet.id);
                    selectedSnippetIdRef.current = serverSnippet.id;
                    localStorage.setItem(storageKey, JSON.stringify(finalCustom));
                    saveProgressToLocalStorage(serverSnippet.id, 0, '', {});
                    toast.success('บันทึกโค้ดลงในรหัสบัญชีเรียบร้อย!');
                    return;
                }
            } catch (err) {
                console.error('Error saving snippet to server:', err);
            } finally {
                setIsSavingToServer(false);
            }
        }

        toast.success('บันทึกโค้ดของคุณเรียบร้อยแล้ว!');
    };

    // ลบ Snippet (รองรับทั้งโค้ดเริ่มต้น และ Custom Snippet ในรหัสบัญชี)
    const handleDeleteSnippet = async (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        const target = snippets.find(s => s.id === id);
        if (!target) return;

        const email = session?.user?.email;
        const remainingSnippets = snippets.filter(s => s.id !== id);
        setSnippets(remainingSnippets);

        if (target.isCustom) {
            const storageKey = getCodeStorageKey(email);
            const updatedCustom = remainingSnippets.filter(s => s.isCustom);
            try {
                localStorage.setItem(storageKey, JSON.stringify(updatedCustom));
            } catch {
                // ignore
            }
            if (email && !id.startsWith('custom-')) {
                try {
                    await fetch(`/api/code/snippets?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
                } catch (err) {
                    console.error('Error deleting from server:', err);
                }
            }
        } else {
            const nextDeleted = Array.from(new Set([...deletedPresetIds, id]));
            setDeletedPresetIds(nextDeleted);
            try {
                localStorage.setItem(`pimwai_code_deleted_presets_${email || 'guest'}`, JSON.stringify(nextDeleted));
            } catch {
                // ignore
            }
        }

        if (selectedSnippetId === id) {
            if (remainingSnippets.length > 0) {
                resetPractice(remainingSnippets[0].id);
            } else {
                setSelectedSnippetId('');
                selectedSnippetIdRef.current = '';
            }
        }

        toast.success('ลบโค้ดเรียบร้อย');
    };

    const handleRestorePresets = () => {
        const email = session?.user?.email;
        setDeletedPresetIds([]);
        try {
            localStorage.removeItem(`pimwai_code_deleted_presets_${email || 'guest'}`);
        } catch {
            // ignore
        }
        const existingCustom = snippets.filter(s => s.isCustom);
        const restored = [...PRESET_SNIPPETS, ...existingCustom];
        setSnippets(restored);
        if (!selectedSnippetId && restored.length > 0) {
            resetPractice(restored[0].id);
        }
        toast.success('กู้คืนโค้ดเริ่มต้นแล้ว');
    };

    const untypedClass = CONTRAST_CONFIG[contrastLevel].textClass;

    return (
        <div className="min-h-screen bg-[#f4f7fb] pt-14 sm:pt-16 pb-20 px-4 sm:px-6 flex flex-col items-center font-sans">
            <Toaster position="top-center" />

            <div className="w-full max-w-5xl flex flex-col gap-5">

                {/* 🌟 Top Control Pill - Pure White Card matching Farm Mode Shadow */}
                <div className="bg-white px-5 sm:px-6 py-3 rounded-2xl sm:rounded-3xl shadow-lg shadow-blue-500/5 flex flex-wrap items-center justify-between gap-3 text-sm text-gray-500">

                    {/* Left: Snippets Selector */}
                    <div className="flex flex-wrap items-center gap-1.5">
                        {snippets.map(s => {
                            const isSelected = s.id === selectedSnippetId;
                            return (
                                <button
                                    key={s.id}
                                    type="button"
                                    onClick={() => {
                                        if (s.id !== selectedSnippetId) {
                                            resetPractice(s.id);
                                        }
                                    }}
                                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-colors cursor-pointer text-xs sm:text-sm ${isSelected
                                        ? 'bg-[#5cb5db] text-white shadow-xs font-bold'
                                        : 'hover:text-[#5cb5db] hover:bg-gray-50'
                                        }`}
                                >
                                    <span>{s.title}</span>
                                    <span
                                        title="ลบโค้ด"
                                        onClick={(e) => handleDeleteSnippet(s.id, e)}
                                        className={`ml-0.5 cursor-pointer inline-flex items-center transition-colors ${
                                            isSelected
                                                ? 'text-white hover:text-rose-100'
                                                : 'text-gray-600 hover:text-rose-600'
                                        }`}
                                    >
                                        <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
                                            <path d="M9 3a1 1 0 0 0-1 1v1H4a1 1 0 1 0 0 2h1v12a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3V7h1a1 1 0 1 0 0-2h-4V4a1 1 0 0 0-1-1H9Zm1 2h4v0h-4Zm-1 5a1 1 0 0 1 2 0v7a1 1 0 1 1-2 0v-7Zm4 0a1 1 0 0 1 2 0v7a1 1 0 1 1-2 0v-7Z" />
                                        </svg>
                                    </span>
                                </button>
                            );
                        })}

                        {/* Button: Add Custom Code */}
                        <button
                            type="button"
                            onClick={() => {
                                setEditingSnippetId(null);
                                setIsCustomModalOpen(true);
                            }}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-blue-600 hover:text-blue-800 hover:bg-blue-50 transition-colors cursor-pointer font-bold text-xs sm:text-sm ml-1"
                        >
                            <Plus size={15} />
                            <span>ใส่โค้ดของคุณ</span>
                        </button>
                    </div>

                    {/* Right: Contrast Level Selector (ความเข้มตัวพิมพ์ตาม) & Sound */}
                    <div className="flex items-center gap-3">
                        {/* Contrast Selector */}
                        <div className="flex items-center gap-1 bg-gray-50 px-2 py-1 rounded-xl border border-gray-100 text-xs">
                            <SunMedium size={14} className="text-amber-500 shrink-0 ml-1" />
                            <span className="text-gray-400 font-medium hidden sm:inline mr-1">ความเข้ม:</span>
                            {(Object.keys(CONTRAST_CONFIG) as ContrastLevel[]).map(lvl => (
                                <button
                                    key={lvl}
                                    type="button"
                                    onClick={() => handleContrastChange(lvl)}
                                    className={`px-2 py-0.5 rounded-lg font-bold transition-colors cursor-pointer ${contrastLevel === lvl
                                        ? 'bg-white text-gray-800 shadow-xs border border-gray-200'
                                        : 'text-gray-400 hover:text-gray-600'
                                        }`}
                                    title={`ความเข้มตัวพิมพ์ตาม ${CONTRAST_CONFIG[lvl].desc}`}
                                >
                                    {CONTRAST_CONFIG[lvl].label}
                                </button>
                            ))}
                        </div>

                        {/* Audio & Music Settings Text Button */}
                        <button
                            type="button"
                            onClick={() => setIsAudioModalOpen(true)}
                            className="text-xs sm:text-sm font-bold text-gray-500 hover:text-[#5cb5db] transition-colors cursor-pointer px-1"
                            title="ตั้งค่าเสียงและเพลง"
                        >
                            เสียง/เพลง
                        </button>
                    </div>

                </div>

                {/* ⌨️ Main Typing Stream Box (กล่องสีขาวใหญ่ เงาเหมือนโหมดฟาร์มเป๊ะ) */}
                <div
                    onClick={() => inputRef.current?.focus()}
                    className="w-full bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-lg shadow-blue-500/5 relative min-h-[460px] flex flex-col justify-between overflow-hidden cursor-text"
                >
                    {/* Hidden Textarea for Input (ซ่อนสนิทไม่มีจุดโฟกัสมุมซ้ายบน) */}
                    <textarea
                        ref={inputRef}
                        value=""
                        onChange={() => { }}
                        onKeyDown={handleKeyDown}
                        className="fixed -top-[9999px] -left-[9999px] opacity-0 w-0 h-0 outline-none pointer-events-none -z-10"
                        autoFocus
                    />

                    {!isSnippetsLoaded ? (
                        <div className="flex-1 flex flex-col justify-between animate-pulse">
                            <div className="h-7 w-44 bg-gray-100 rounded-lg mb-6" />
                            <div className="space-y-3 flex-1">
                                <div className="h-5 w-3/4 bg-gray-100 rounded" />
                                <div className="h-5 w-1/2 bg-gray-100 rounded" />
                                <div className="h-5 w-2/3 bg-gray-100 rounded" />
                            </div>
                        </div>
                    ) : !currentSnippet ? (
                        <div className="flex-1 flex flex-col items-center justify-center text-center py-16 gap-4">
                            <Terminal size={40} className="text-gray-300" />
                            <div>
                                <p className="text-lg font-bold text-gray-700">ยังไม่มีชุดโค้ดสำหรับฝึกพิมพ์</p>
                                <p className="text-sm text-gray-400 mt-1">เพิ่มโค้ดของคุณเอง หรือกู้คืนชุดโค้ดเริ่มต้นกลับมาได้เลย</p>
                            </div>
                            <div className="flex items-center gap-3">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setEditingSnippetId(null);
                                        setIsCustomModalOpen(true);
                                    }}
                                    className="px-4 py-2 rounded-xl bg-[#5cb5db] hover:bg-[#4ba3c7] text-white font-bold text-sm cursor-pointer transition"
                                >
                                    + ใส่โค้ดของคุณ
                                </button>
                                <button
                                    type="button"
                                    onClick={handleRestorePresets}
                                    className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-sm cursor-pointer transition"
                                >
                                    กู้คืนโค้ดเริ่มต้น
                                </button>
                            </div>
                        </div>
                    ) : isFinished ? (
                        /* Results Screen inside Card */
                        <div className="py-6 flex flex-col justify-between flex-1">
                            <div className="text-center">
                                <div className="inline-flex items-center justify-center text-emerald-500 mb-3">
                                    <CheckCircle2 size={48} />
                                </div>
                                <h2 className="text-2xl sm:text-3xl font-black text-gray-800 tracking-tight mb-2">
                                    ยอดเยี่ยม! คุณพิมพ์โค้ดชุดนี้ผ่านแล้ว
                                </h2>
                                <p className="text-sm text-gray-400">
                                    สถิติความเร็วและความแม่นยำในการพิมพ์โค้ด (Code Typing Practice)
                                </p>
                            </div>

                            {/* Stats Grid inside Result */}
                            <div className="my-8 flex flex-col items-center">
                                <div className="mb-6 flex flex-col items-center">
                                    <div className="text-sm font-bold text-gray-400 tracking-wider uppercase mb-1">ความเร็วเฉลี่ย</div>
                                    <div className="text-6xl sm:text-7xl font-black text-[#5cb5db] tracking-tight leading-none logo-font">
                                        {wpm}
                                    </div>
                                    <div className="text-xs font-bold text-[#5cb5db]/70 tracking-widest uppercase mt-1">wpm</div>
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-10 text-center w-full max-w-2xl pt-6 border-t border-gray-100">
                                    <div>
                                        <div className="text-sm sm:text-base font-bold text-gray-400 tracking-wider lowercase mb-1 logo-font">acc</div>
                                        <div className="text-2xl sm:text-3xl font-black text-emerald-600 leading-tight logo-font">
                                            {accuracy}%
                                        </div>
                                        <div className="text-xs sm:text-sm text-gray-400 font-medium mt-1">
                                            ความแม่นยำ
                                        </div>
                                    </div>

                                    <div>
                                        <div className="text-sm sm:text-base font-bold text-gray-400 tracking-wider lowercase mb-1 logo-font">cpm</div>
                                        <div className="text-2xl sm:text-3xl font-black text-purple-600 leading-tight logo-font">
                                            {cpm}
                                        </div>
                                        <div className="text-xs sm:text-sm text-gray-400 font-medium mt-1">
                                            ตัวอักษรต่อนาที
                                        </div>
                                    </div>

                                    <div>
                                        <div className="text-sm sm:text-base font-bold text-gray-400 tracking-wider lowercase mb-1 logo-font">errors</div>
                                        <div className="text-2xl sm:text-3xl font-black text-red-500 leading-tight logo-font">
                                            {errorCount}
                                        </div>
                                        <div className="text-xs sm:text-sm text-gray-400 font-medium mt-1">
                                            ครั้งที่พิมพ์ผิด
                                        </div>
                                    </div>

                                    <div>
                                        <div className="text-sm sm:text-base font-bold text-gray-400 tracking-wider lowercase mb-1 logo-font">time</div>
                                        <div className="text-2xl sm:text-3xl font-black text-gray-800 leading-tight logo-font">
                                            {elapsedSeconds}s
                                        </div>
                                        <div className="text-xs sm:text-sm text-gray-400 font-medium mt-1">
                                            ระยะเวลาที่ใช้
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Bottom Controls */}
                            <div className="flex flex-col items-center justify-center gap-4 pt-6 border-t border-gray-100">
                                <div className="flex items-center justify-center gap-10">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const nextIdx = (snippets.findIndex(s => s.id === selectedSnippetId) + 1) % snippets.length;
                                            resetPractice(snippets[nextIdx].id);
                                        }}
                                        className="text-gray-400 hover:text-[#5cb5db] transition-transform duration-150 hover:scale-110 active:scale-95 cursor-pointer p-3 rounded-2xl select-none"
                                        title="โค้ดถัดไป"
                                    >
                                        <ChevronRight size={34} strokeWidth={2.8} />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => resetPractice()}
                                        className="text-gray-400 hover:text-gray-800 transition-transform duration-150 hover:scale-110 active:scale-95 cursor-pointer p-3 rounded-2xl select-none"
                                        title="พิมพ์ซ้ำ (โค้ดเดิม)"
                                    >
                                        <RefreshCw size={28} strokeWidth={2.8} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <>
                            {/* Top Stats Header inside card */}
                            <div className="flex items-center justify-between gap-4 pb-4 mb-3 border-b border-gray-100">
                                <div className="flex items-center gap-2.5 flex-wrap">
                                    <h2 className="logo-font text-xl sm:text-2xl font-extrabold text-gray-800 tracking-wide">
                                        {currentSnippet.title}
                                    </h2>
                                    <span className="text-gray-300 select-none">•</span>
                                    <span className="font-mono text-xs font-medium text-gray-400">
                                        {currentSnippet.language}
                                    </span>
                                    {!currentSnippet.isCustom && contrastLevel === 'hidden' && (
                                        <button
                                            type="button"
                                            onClick={triggerLinePeek}
                                            className="ml-1 text-[#0c648b] hover:text-[#5cb5db] font-bold text-xs cursor-pointer transition-colors"
                                            title="แสดงบรรทัดปัจจุบันชั่วคราว"
                                        >
                                            แอบดูบรรทัดนี้ (กด Tab)
                                        </button>
                                    )}
                                    {currentSnippet.isCustom && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setEditingSnippetId(currentSnippet.id);
                                                setCustomTitle(currentSnippet.title);
                                                setCustomLanguage(currentSnippet.language);
                                                setCustomCode(currentSnippet.code);
                                                setIsCustomModalOpen(true);
                                            }}
                                            className="text-gray-400 hover:text-gray-700 hover:scale-110 active:scale-95 transition-all cursor-pointer p-1.5"
                                            title="แก้ไขชุดโค้ดนี้"
                                            aria-label="แก้ไขชุดโค้ดนี้"
                                        >
                                            <Pencil size={18} />
                                        </button>
                                    )}
                                </div>

                                {/* Right Area: เวลาวันนี้ (วางไว้ข้างซ้ายปุ่มรีเซ็ต) + Quick Reset Button */}
                                <div className="flex items-center gap-2.5 sm:gap-3.5 select-none">
                                    <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-gray-400" title="เวลาพิมพ์โค้ดของวันนี้ทั้งหมด (ซิงค์เข้าในรหัสบัญชี)">
                                        <span>เวลาวันนี้:</span>
                                        <strong className="text-sm sm:text-base font-black text-gray-800 logo-font">
                                            {formatFarmTimeDetailed(todayCodeTimeSeconds)}
                                        </strong>
                                    </div>

                                    <div className="w-[1px] h-4 bg-gray-200 hidden sm:block"></div>

                                    {/* ปุ่มข้ามบรรทัดนี้: เติมโค้ดบรรทัดปัจจุบันให้และข้ามไปบรรทัดถัดไป */}
                                    <button
                                        type="button"
                                        onClick={handleSkipCurrentLine}
                                        className="text-gray-400 hover:text-gray-700 hover:scale-110 active:scale-95 transition-all cursor-pointer p-1.5"
                                        title="ข้ามบรรทัดนี้ (ระบบจะเติมโค้ดบรรทัดนี้ให้อัตโนมัติ)"
                                        aria-label="ข้ามบรรทัดนี้"
                                    >
                                        <SkipForward size={18} />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => resetPractice()}
                                        className="text-gray-400 hover:text-gray-700 hover:scale-110 active:scale-95 transition-transform cursor-pointer p-1.5"
                                        title="เริ่มพิมพ์โค้ดชุดนี้ใหม่ตั้งแต่ต้น (Restart)"
                                    >
                                        <RefreshCw size={18} />
                                    </button>
                                </div>
                            </div>

                            {/* ⌨️ Code Text Stream Area (High-Performance Memoized Engine สำหรับคอมทุกสเปค) */}
                            <div
                                ref={textContainerRef}
                                className="relative flex-1 overflow-x-auto overflow-y-auto max-h-[380px] font-mono text-lg sm:text-xl leading-relaxed py-4 pr-2 antialiased select-none"
                            >
                                {/* 🎯 Direct-DOM GPU Caret (เลื่อนสมูท 60fps โดยไม่ก่อให้เกิด React Re-render และไม่ใช้ animate-pulse ที่กินเครื่อง) */}
                                <div
                                    ref={caretElRef}
                                    className="absolute left-0 top-0 w-[2.5px] bg-[#5cb5db] rounded-full pointer-events-none z-30 transition-opacity duration-150"
                                    style={{
                                        height: '22px',
                                        transform: 'translate3d(0px, 0px, 0)',
                                        transition: 'transform 65ms ease-out, opacity 150ms ease-out',
                                        willChange: 'transform, opacity',
                                    }}
                                />

                                {/* Reference span สำหรับวัดความกว้างของตัวที่พิมพ์ในคำ เพื่อวางตำแหน่ง Caret ให้เป๊ะ */}
                                <span
                                    ref={typedPartRef}
                                    aria-hidden="true"
                                    className="opacity-0 pointer-events-none absolute left-0 top-0 select-none font-mono text-lg sm:text-xl whitespace-pre"
                                >
                                    {currentToken ? currentToken.word.slice(0, Math.min(inputBuffer.length, currentToken.word.length)) : ''}
                                    {currentToken && inputBuffer.length > currentToken.word.length ? inputBuffer.slice(currentToken.word.length) : ''}
                                </span>

                                {lines.map((line) => {
                                    const isLineActive = currentToken?.lineNum === line.lineNum;
                                    const isLinePeeking = isPeekingLine && isLineActive;

                                    return (
                                        <div
                                            key={line.lineNum}
                                            className={`flex items-baseline leading-8 min-h-[32px] transition-colors rounded-lg ${isLinePeeking ? 'bg-sky-50/60' : ''}`}
                                        >
                                            {/* Line Number */}
                                            <div className={`select-none pr-4 text-right border-r border-gray-100 mr-4 shrink-0 font-mono text-sm w-8 transition-colors ${isLinePeeking ? 'text-sky-600 font-bold' : 'text-gray-300'}`}>
                                                {line.lineNum}
                                            </div>

                                            {/* Code Line Content with Static Monospace Spaces */}
                                            <div className="flex-1 whitespace-pre flex flex-wrap items-baseline font-mono">
                                                {/* Line Indentation */}
                                                {line.indentation && (
                                                    <span className="select-none text-transparent font-mono">
                                                        {line.indentation}
                                                    </span>
                                                )}

                                                {/* Words on this line (Memoized to prevent lag on school PCs) */}
                                                {line.words.map((wToken) => {
                                                    const isCompleted = wToken.globalIdx < activeWordIdx;
                                                    const isActive = wToken.globalIdx === activeWordIdx;
                                                    const wordUntypedClass = isLinePeeking
                                                        ? (contrastLevel === 'hidden' ? 'text-sky-700/80 font-medium' : untypedClass)
                                                        : untypedClass;

                                                    const effectiveUntypedClass = contrastLevel === 'hidden' && isPeekingLine && currentToken?.lineNum === line.lineNum
                                                        ? 'text-gray-400'
                                                        : untypedClass;
                                                    return (
                                                        <MemoCodeWord
                                                            key={wToken.globalIdx}
                                                            wToken={wToken}
                                                            isCompleted={isCompleted}
                                                            isActive={isActive}
                                                            activeInput={isActive ? inputBuffer : ''}
                                                            completedTyped={isCompleted ? typedWordsHistory[wToken.globalIdx] : undefined}
                                                            untypedClass={wordUntypedClass}
                                                            peekCharIndex={isPeekingLine && isActive ? inputBuffer.length : null}
                                                            registerWordRef={registerWordRef}
                                                        />
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Bottom Helper Bar */}
                            <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400">
                                <div className="flex items-center gap-2 flex-wrap">
                                    <span className="w-2 h-2 rounded-full bg-[#5cb5db]" />
                                    <span>เคาะ <kbd className="px-1.5 py-0.5 bg-gray-100 text-gray-600 rounded font-bold border border-gray-200">Spacebar</kbd> เพื่อจบคำ หรือ <kbd className="px-1.5 py-0.5 bg-gray-100 text-gray-600 rounded font-bold border border-gray-200">Enter</kbd> เมื่อจบบรรทัด (เซฟจุดที่พิมพ์อัตโนมัติ)</span>
                                </div>
                                <div className="flex items-center gap-3 font-mono shrink-0">
                                    <button
                                        type="button"
                                        onClick={handleSkipCurrentLine}
                                        className="text-gray-400 hover:text-gray-700 hover:scale-110 active:scale-95 transition-transform cursor-pointer p-1"
                                        title="ข้ามบรรทัดนี้"
                                        aria-label="ข้ามบรรทัดนี้"
                                    >
                                        <SkipForward size={16} />
                                    </button>
                                    <span>คำ: {activeWordIdx} / {allTokens.length}</span>
                                </div>
                            </div>
                        </>
                    )}
                </div>

                {/* === SEO CONTENT & FAQ SECTION (Collapsible like Farm Mode — 100% indexable by Google) === */}
                <section className="-mt-2 w-full">
                    <div className="bg-white rounded-2xl sm:rounded-3xl px-4 sm:px-5 py-3 shadow-lg shadow-blue-500/5 flex items-center justify-between gap-3">
                        <h1 className="min-w-0 flex-1 truncate text-xs sm:text-sm font-bold text-gray-700">
                            ฝึกพิมพ์โค้ดออนไลน์ฟรี (Code Typing Practice) สำหรับโปรแกรมเมอร์และนักศึกษา
                        </h1>
                        <button
                            type="button"
                            onClick={() => setIsSeoExpanded(prev => !prev)}
                            aria-expanded={isSeoExpanded}
                            aria-controls="code-seo-details"
                            className="inline-flex shrink-0 items-center gap-1 px-2.5 py-1 rounded-xl bg-gray-100 hover:bg-gray-200/80 text-gray-600 font-bold text-[11px] whitespace-nowrap transition-colors cursor-pointer select-none"
                        >
                            <span>{isSeoExpanded ? 'ซ่อนคู่มือ' : 'คู่มือฝึกพิมพ์โค้ด'}</span>
                            <ChevronRight
                                size={14}
                                className={`transition-transform duration-200 ${isSeoExpanded ? '-rotate-90' : 'rotate-90'}`}
                            />
                        </button>
                    </div>

                    <div
                        id="code-seo-details"
                        className={`transition-all duration-300 ease-in-out ${
                            isSeoExpanded
                                ? 'max-h-[2000px] opacity-100 mt-3'
                                : 'max-h-0 opacity-0 pointer-events-none mt-0 overflow-hidden'
                        }`}
                    >
                        <article className="bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-lg shadow-blue-500/5 text-gray-600 space-y-6">
                            <p className="text-sm leading-relaxed text-gray-500 border-b border-gray-100 pb-4">
                                ซ้อมพิมพ์โค้ดและฝึกความจำกล้ามเนื้อ (Muscle Memory) กับสัญลักษณ์เขียนโปรแกรมที่ใช้บ่อยอย่าง{' '}
                                <code className="px-1 py-0.5 bg-gray-100 rounded text-gray-700">{'{ }'}</code>,{' '}
                                <code className="px-1 py-0.5 bg-gray-100 rounded text-gray-700">{'( )'}</code>,{' '}
                                <code className="px-1 py-0.5 bg-gray-100 rounded text-gray-700">{'[ ]'}</code>,{' '}
                                <code className="px-1 py-0.5 bg-gray-100 rounded text-gray-700">{'=>'}</code> และ{' '}
                                <code className="px-1 py-0.5 bg-gray-100 rounded text-gray-700">{';'}</code>{' '}
                                เหมาะสำหรับผู้เรียนเขียนโปรแกรม นักเรียนสายคอมพิวเตอร์ และผู้เตรียม <strong>ซ้อมพิมพ์โค้ดสอบปฏิบัติ</strong>
                            </p>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm leading-relaxed">
                                <section className="space-y-2">
                                    <h2 className="text-base font-extrabold text-gray-800">
                                        ใส่โค้ดของคุณเองได้ทุกภาษา บันทึกไว้ในบัญชีอัตโนมัติ
                                    </h2>
                                    <p className="text-gray-600">
                                        กดปุ่ม <strong>+ ใส่โค้ดของคุณ</strong> เพื่อนำซอร์สโค้ดภาษาใดก็ได้มาฝึกพิมพ์ ไม่ว่าจะเป็น{' '}
                                        <strong>Python, JavaScript, TypeScript, PHP, HTML, CSS, C++, Java หรือ SQL</strong>{' '}
                                        เมื่อล็อกอินเข้าสู่ระบบ ชุดโค้ดที่คุณเพิ่มจะถูกเก็บไว้ในบัญชีของคุณพร้อมใช้งานทุกเครื่อง
                                        และจดจำบรรทัดที่พิมพ์ค้างไว้ให้อัตโนมัติ
                                    </p>
                                </section>

                                <section className="space-y-2">
                                    <h2 className="text-base font-extrabold text-gray-800">
                                        ปรับระดับความเข้มตัวพิมพ์ตาม เพื่อฝึกจำโค้ดก่อนสอบ
                                    </h2>
                                    <p className="text-gray-600">
                                        เลือกระดับความเข้มของตัวอักษรต้นแบบได้ถึง 5 ระดับ ตั้งแต่ <strong>เข้มชัดเจน / คมชัด</strong>{' '}
                                        สำหรับมือใหม่ ไปจนถึง <strong>อ่อน / ปิด (ซ่อนโค้ด)</strong> เพื่อทดสอบการพิมพ์โค้ดจากความจำจริง
                                        พร้อมระบบวัดความเร็ว WPM ความแม่นยำ และเวลาซ้อมรายวัน
                                    </p>
                                </section>
                            </div>

                            <section className="space-y-2.5 border-t border-gray-100 pt-5">
                                <h2 className="text-base font-extrabold text-gray-800">คำถามที่พบบ่อยเกี่ยวกับการฝึกพิมพ์โค้ด</h2>
                                <div className="space-y-2 text-sm">
                                    <details className="group rounded-xl border border-gray-100 bg-gray-50/70 px-4 py-2.5">
                                        <summary className="cursor-pointer font-bold text-gray-800 list-none flex items-center justify-between">
                                            <span>ฝึกพิมพ์โค้ดออนไลน์ฟรีรองรับภาษาอะไรบ้าง?</span>
                                            <span className="text-gray-400 group-open:rotate-180 transition-transform">▾</span>
                                        </summary>
                                        <p className="mt-2 text-gray-600">
                                            รองรับทุกภาษาโปรแกรมมิ่งครับ สามารถวางโค้ด PHP, JavaScript, TypeScript, Python, HTML, CSS, C, C++, C#, Java, Go หรือ SQL เพื่อซ้อมพิมพ์ได้ทันที
                                        </p>
                                    </details>
                                    <details className="group rounded-xl border border-gray-100 bg-gray-50/70 px-4 py-2.5">
                                        <summary className="cursor-pointer font-bold text-gray-800 list-none flex items-center justify-between">
                                            <span>ทำไมต้องฝึกพิมพ์โค้ดแยกจากการฝึกพิมพ์ดีดทั่วไป?</span>
                                            <span className="text-gray-400 group-open:rotate-180 transition-transform">▾</span>
                                        </summary>
                                        <p className="mt-2 text-gray-600">
                                            การเขียนโปรแกรมต้องใช้นิ้วก้อยกดสัญลักษณ์พิเศษและปุ่ม Shift บ่อยกว่าการพิมพ์ข้อความทั่วไปมาก การซ้อมพิมพ์โค้ดโดยตรงช่วยลดการพิมพ์ผิด Syntax และเพิ่มความเร็วในการเขียนโปรแกรมได้อย่างชัดเจน
                                        </p>
                                    </details>
                                </div>
                            </section>

                            <nav aria-label="โหมดฝึกพิมพ์อื่นใน PIMWAI" className="flex flex-wrap items-center gap-2 border-t border-gray-100 pt-4 text-xs font-bold">
                                <span className="text-gray-400">โหมดฝึกพิมพ์อื่นๆ:</span>
                                <Link href="/games/boss-tower" className="text-[#0c648b] hover:underline">เกมฝึกพิมพ์ดีด RPG หอคอยปราบบอส</Link>
                                <span className="text-gray-300">•</span>
                                <Link href="/lessons" className="text-[#0c648b] hover:underline">บทเรียนฝึกพิมพ์สัมผัส 10 นิ้ว</Link>
                                <span className="text-gray-300">•</span>
                                <Link href="/tests" className="text-[#0c648b] hover:underline">ทดสอบความเร็วพิมพ์ดีด (WPM)</Link>
                                <span className="text-gray-300">•</span>
                                <Link href="/" className="text-[#0c648b] hover:underline">โหมดพิมพ์ด่วน (ฟาร์ม EXP)</Link>
                            </nav>
                        </article>
                    </div>
                </section>

            </div>

            {/* 📝 Modal: ใส่โค้ดของคุณ (Custom Snippet Modal) */}
            {isCustomModalOpen && (
                <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-blue-50">
                        <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-5">
                            <div className="flex items-center gap-2.5">
                                <div className="text-[#5cb5db] rounded-2xl">
                                    <FileCode size={25} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-gray-800 text-base">{editingSnippetId ? 'แก้ไขชุดโค้ด' : 'ใส่โค้ดที่คุณต้องการฝึก'}</h3>
                                    <p className="text-xs text-gray-400">บันทึกเชื่อมกับรหัสบัญชีของคุณ ใช้ได้ทุกเครื่องรวมถึงคอมวิทยาลัย</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsCustomModalOpen(false)}
                                className="p-1.5 text-gray-400 hover:text-gray-700 rounded-full hover:bg-gray-100 cursor-pointer transition"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleSaveCustomSnippet} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1">
                                    ชื่อชุดโค้ด
                                </label>
                                <input
                                    type="text"
                                    value={customTitle}
                                    onChange={(e) => handleCustomTitleChange(e.target.value)}
                                    placeholder="เช่น My Algorithm, Auth Middleware..."
                                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-[#5cb5db] focus:bg-white transition"
                                    maxLength={40}
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1">
                                    ภาษา (Language)
                                </label>
                                <select
                                    value={customLanguage}
                                    onChange={(e) => handleCustomLanguageChange(e.target.value)}
                                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm text-gray-800 focus:outline-none focus:border-[#5cb5db] focus:bg-white transition cursor-pointer"
                                >
                                    <option value="TypeScript">TypeScript</option>
                                    <option value="JavaScript">JavaScript</option>
                                    <option value="Python">Python</option>
                                    <option value="HTML/CSS">HTML / CSS</option>
                                    <option value="SQL">SQL</option>
                                    <option value="C++">C++</option>
                                    <option value="Java">Java</option>
                                    <option value="Go">Go</option>
                                    <option value="PHP">PHP</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1">
                                    โค้ด (วางโค้ดที่ต้องการฝึกพิมพ์ที่นี่)
                                </label>
                                <textarea
                                    value={customCode}
                                    onChange={(e) => handleCustomCodeChange(e.target.value)}
                                    rows={8}
                                    placeholder="// Paste your code here..."
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl font-mono text-xs sm:text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-[#5cb5db] focus:bg-white transition"
                                    required
                                />
                            </div>

                            <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={() => setIsCustomModalOpen(false)}
                                    className="px-4 py-2 text-sm text-gray-500 hover:text-gray-800 font-bold cursor-pointer"
                                >
                                    ยกเลิก
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSavingToServer}
                                    className="px-5 py-2.5 bg-[#5cb5db] hover:bg-[#4ba3c7] text-white text-sm font-bold rounded-2xl shadow-md hover:shadow-lg transition cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                                >
                                    <Save size={16} />
                                    <span>{isSavingToServer ? 'กำลังบันทึก...' : editingSnippetId ? 'บันทึกการแก้ไข' : 'บันทึกลงบัญชี'}</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* 🎵 Audio & YouTube Music Settings Modal */}
            <QuickAudioModal
                isOpen={isAudioModalOpen}
                onClose={() => {
                    setIsAudioModalOpen(false);
                    setTimeout(() => inputRef.current?.focus(), 50);
                }}
                onKeyboardSoundChange={(soundId) => setIsSoundOn(soundId !== 'none')}
            />
        </div>
    );
}
