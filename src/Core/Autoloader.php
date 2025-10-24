<?php

namespace App\Core;

// asumsi namespace 'App\' <=> 'src/'.
class Autoloader
{
    protected string $baseDir;

    public function __construct(string $baseDir)
    {
        // baseDir harus berakhir dengan separator direktori
        $this->baseDir = rtrim($baseDir, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR;
    }

    //implementasi spl_autoload_register().
    public function register(): void
    {
        spl_autoload_register([$this, 'loadClass']);
    }

    protected function loadClass(string $className): void
    {
        // periksa apakah class berada di namespace root proyek (App\)
        $prefix = 'App\\';
        $prefixLength = strlen($prefix);

        if (strncmp($prefix, $className, $prefixLength) !== 0) {
            return;
        }

        // hapus prefix namespace (App\)
        $relativeClass = substr($className, $prefixLength);

        // \ => /, add .php suffix
        $file = $this->baseDir . str_replace('\\', DIRECTORY_SEPARATOR, $relativeClass) . '.php';

        if (file_exists($file)) {
            require $file;
        }
    }
}