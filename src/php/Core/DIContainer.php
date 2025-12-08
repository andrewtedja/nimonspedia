<?php
namespace App\Core;

/**
 * Dependency Injection Container class
 * lazy load objects/layers
 * auto resolve parameter/dependency recursively
 */
class DIContainer
{
    private array $factories = [];
    private array $instances = [];

    public function set(string $key, callable $factory): void
    {
        $this->factories[$key] = $factory;
    }

    public function get(string $key)
    {
        if (isset($this->instances[$key])) {
            return $this->instances[$key];
        }

        if (!isset($this->factories[$key])) {
            if (class_exists($key)) {
                $this->instances[$key] = $this->autoResolve($key);
                return $this->instances[$key];
            }
            throw new \Exception("No factory found for key '{$key}'");
        }

        $this->instances[$key] = $this->factories[$key]($this);
        return $this->instances[$key];
    }

    private function autoResolve(string $class)
    {
        $ref = new \ReflectionClass($class);
        $ctor = $ref->getConstructor();

        if (!$ctor) {
            return new $class;
        }

        $params = [];
        foreach ($ctor->getParameters() as $param) {
            $type = $param->getType();
            if ($type && !$type->isBuiltin()) {
                $params[] = $this->get($type->getName());
            } else {
                throw new \Exception("Cannot auto-resolve {$param->getName()}");
            }
        }

        return $ref->newInstanceArgs($params);
    }
}
