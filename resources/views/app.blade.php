<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title inertia>{{ config('app.name', 'GROWSPACE') }}</title>

    <style>
        html, body {
            margin: 0;
            padding: 0;
            background-color: #281A12;
            min-height: 100vh;
        }

        #app {
            position: relative;
            z-index: 1;
            background-color: transparent !important;
            min-height: 100vh;
        }
    </style>

    {{-- Editorial Typography: Cormorant Garamond (Heading & Italic Accent) + Plus Jakarta Sans (Body) + Barlow Condensed (Gallery Display) --}}
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600;1,700&family=Playfair+Display:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">

    @viteReactRefresh
    @vite(['resources/css/app.css', 'resources/js/app.jsx'])
    @inertiaHead
</head>
<body class="min-h-screen text-espresso font-sans antialiased">
    <img
        src="/images/bubbbb.jpeg"
        alt=""
        aria-hidden="true"
        style="position: fixed; inset: 0; width: 100vw; height: 100vh; object-fit: cover; object-position: center center; z-index: 0; pointer-events: none; user-select: none;"
    />
    <div
        class="pointer-events-none fixed inset-0 z-0 bg-[#1E1610]/55"
        aria-hidden="true"
    ></div>
    @inertia
</body>
</html>
