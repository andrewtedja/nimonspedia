<?php
return [
    'host' => getenv('DB_HOST') ?: 'postgres',
    'port' => getenv('DB_PORT') ?: '5432',
    'database' => getenv('DB_DATABASE') ?: 'nimonspedia',
    'user' => getenv('DB_USER') ?: 'nimons',
    'password' => getenv('DB_PASSWORD') ?: 'secret',
];