<?php
declare(strict_types=1);

if (!function_exists('str_contains')) {
    function str_contains(string $haystack, string $needle): bool
    {
        return $needle === '' || strpos($haystack, $needle) !== false;
    }
}

const CONCURSOS = [
    'PC-MA',
    'PC-TO',
    'PC-PE',
    'Polícia Penal-PE',
    'Perícia Oficial do Maranhão',
    'Seap-MA',
    'Câmara dos Deputados',
    'Outro concurso Cebraspe',
];

function limpar(string $valor, int $max): string
{
    $valor = trim(preg_replace('/\s+/u', ' ', $valor) ?? '');
    $valor = str_replace(["\t", "\r", "\n", "\0"], ' ', $valor);
    if (function_exists('mb_strlen') && function_exists('mb_substr')) {
        if (mb_strlen($valor) > $max) {
            $valor = mb_substr($valor, 0, $max);
        }
    } elseif (strlen($valor) > $max) {
        $valor = substr($valor, 0, $max);
    }
    return $valor;
}

function tamanho(string $valor): int
{
    return function_exists('mb_strlen') ? mb_strlen($valor) : strlen($valor);
}

function quer_json(): bool
{
    $accept = $_SERVER['HTTP_ACCEPT'] ?? '';
    return str_contains($accept, 'application/json');
}

function responder(bool $ok, string $codigo = ''): void
{
    if (quer_json()) {
        http_response_code($ok ? 200 : 422);
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
        echo json_encode(
            $ok ? ['ok' => true] : ['ok' => false, 'erro' => $codigo],
            JSON_UNESCAPED_UNICODE
        );
        exit;
    }
    if ($ok) {
        header('Location: obrigado_retafinal.html', true, 303);
        exit;
    }
    header('Location: retafinal.html?erro=' . rawurlencode($codigo) . '#presenca', true, 303);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Location: retafinal.html#presenca', true, 303);
    exit;
}

$tamanho = (int) ($_SERVER['CONTENT_LENGTH'] ?? 0);
if ($tamanho > 20000) {
    responder(false, 'envio');
}

if (trim((string) ($_POST['empresa'] ?? '')) !== '') {
    responder(true);
}

$origem = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origem !== '') {
    $origemHost = parse_url($origem, PHP_URL_HOST);
    $siteHost = parse_url('http://' . ($_SERVER['HTTP_HOST'] ?? ''), PHP_URL_HOST);
    if (!$origemHost || !$siteHost || strcasecmp((string) $origemHost, (string) $siteHost) !== 0) {
        responder(false, 'origem');
    }
}

$nome = limpar((string) ($_POST['nome'] ?? ''), 80);
$email = limpar((string) ($_POST['email'] ?? ''), 120);
$whats = preg_replace('/\D+/', '', limpar((string) ($_POST['whatsapp'] ?? ''), 30)) ?? '';
$concurso = limpar((string) ($_POST['concurso'] ?? ''), 80);

if (tamanho($nome) < 3) {
    responder(false, 'nome');
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    responder(false, 'email');
}
if (strlen($whats) < 10 || strlen($whats) > 13) {
    responder(false, 'whats');
}
if (!in_array($concurso, CONCURSOS, true)) {
    responder(false, 'concurso');
}

$dir = __DIR__ . '/leads';
if (!is_dir($dir) && !mkdir($dir, 0755, true) && !is_dir($dir)) {
    responder(false, 'envio');
}

$arquivo = $dir . '/retafinal.txt';
$novo = !is_file($arquivo);
$fh = fopen($arquivo, 'ab');
if ($fh === false) {
    responder(false, 'envio');
}
if (!flock($fh, LOCK_EX)) {
    fclose($fh);
    responder(false, 'envio');
}

if ($novo || filesize($arquivo) === 0) {
    fwrite($fh, "data\tnome\temail\twhatsapp\tconcurso\n");
}

$agora = new DateTimeImmutable('now', new DateTimeZone('America/Sao_Paulo'));
$linha = $agora->format('Y-m-d H:i:s') . "\t{$nome}\t{$email}\t{$whats}\t{$concurso}\n";
$gravou = fwrite($fh, $linha);
fflush($fh);
flock($fh, LOCK_UN);
fclose($fh);

if ($gravou === false) {
    responder(false, 'envio');
}

responder(true);
