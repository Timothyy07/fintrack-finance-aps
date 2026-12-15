<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title inertia>Fintrack Finance Aps — Keuangan Pribadi</title>
    @viteReactRefresh
    @vite(['frontend/app.css', 'frontend/app.tsx'])
    @inertiaHead
</head>
<body class="bg-obsidian text-bone antialiased">
    @inertia
</body>
</html>
