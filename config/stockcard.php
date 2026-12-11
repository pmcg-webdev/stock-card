<?php

return [
    'admin' => [
        'name' => env('ADMIN_NAME', 'Administrator'),
        'email' => env('ADMIN_EMAIL'),
        'password' => env('ADMIN_PASSWORD'),
    ],
    'auth' => [
        'default' => env("USER_DEFAULT_PASSWORD", env("APP_ENV") === "local" ? "password" : null),
    ],
    'development' => [
        'seed_users' => env('SEED_USERS', false),
        'seed_demo' => env('SEED_DEMO', false),
    ],
];