<?php
// Бэкенд админки: логин, список страниц, чтение/запись html, загрузка картинок.
session_start();
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

$CFG = require __DIR__ . '/admin-config.php';
$root = __DIR__;

function out($x) { echo json_encode($x, JSON_UNESCAPED_UNICODE); exit; }
function fail($m, $c = 400) { http_response_code($c); out(array('ok' => false, 'error' => $m)); }
function body() { $b = json_decode(file_get_contents('php://input'), true); return is_array($b) ? $b : $_POST; }
function ok_html_name($n) { return preg_match('/^[a-z0-9\-]+\.html$/i', $n) && $n !== 'admin.html'; }

$a = isset($_GET['a']) ? $_GET['a'] : (isset($_POST['a']) ? $_POST['a'] : '');

if ($a === 'login') {
  $b = body();
  $em = isset($b['email']) ? trim($b['email']) : '';
  $pw = isset($b['pass']) ? $b['pass'] : '';
  if (hash_equals($CFG['email'], $em) && hash_equals($CFG['password'], $pw)) {
    session_regenerate_id(true);
    $_SESSION['adm'] = 1;
    out(array('ok' => true));
  }
  fail('Неверный email или пароль', 401);
}

if (empty($_SESSION['adm'])) fail('Нет доступа', 401);

if ($a === 'logout') { $_SESSION = array(); session_destroy(); out(array('ok' => true)); }

if ($a === 'list') {
  $fs = array();
  foreach (scandir($root) as $n) if (ok_html_name($n)) $fs[] = $n;
  out(array('ok' => true, 'files' => $fs));
}

if ($a === 'get') {
  $f = isset($_GET['f']) ? $_GET['f'] : '';
  if (!ok_html_name($f)) fail('bad file');
  $p = $root . '/' . $f;
  if (!is_file($p)) fail('Нет файла', 404);
  out(array('ok' => true, 'html' => file_get_contents($p)));
}

if ($a === 'save') {
  $b = body();
  $f = isset($b['f']) ? $b['f'] : '';
  $h = isset($b['html']) ? $b['html'] : '';
  if (!ok_html_name($f)) fail('bad file');
  if (strlen($h) < 100 || strlen($h) > 3000000) fail('bad size');
  if (strpos($h, '</html>') === false) fail('not html');
  if (file_put_contents($root . '/' . $f, $h, LOCK_EX) === false) fail('write error');
  out(array('ok' => true));
}

if ($a === 'upload') {
  if (empty($_FILES['f']) || $_FILES['f']['error'] !== UPLOAD_ERR_OK) fail('upload error');
  $name = basename($_FILES['f']['name']);
  $name = preg_replace('/[^\w.\-а-яёА-ЯЁ]+/u', '-', $name);
  if (!preg_match('/\.(jpe?g|png|webp|gif|svg|avif|mp4|webm)$/i', $name)) fail('bad type');
  if (!is_dir($root . '/assets')) mkdir($root . '/assets', 0755, true);
  if (!move_uploaded_file($_FILES['f']['tmp_name'], $root . '/assets/' . $name)) fail('save error');
  out(array('ok' => true, 'path' => 'assets/' . $name));
}

fail('unknown action');
