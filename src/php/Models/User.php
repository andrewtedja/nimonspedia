<?php

namespace App\Models;

class User
{
    public ?int $user_id = null;
    public string $email;
    public string $password; // hashed
    public string $role;
    public string $name;
    public ?string $address = null;
    public int $balance = 0;
    public \DateTime $created_at;
    public \DateTime $updated_at;

    public function __construct(array $data = [])
    {
        foreach ($data as $key => $value) {
            if (property_exists($this, $key)) {
                if (in_array($key, ['created_at', 'updated_at']) && is_string($value)) {
                    $this->$key = new \DateTime($value);
                } else {
                    $this->$key = $value;
                }
            }
        }

        if (!isset($this->created_at)) {
            $this->created_at = new \DateTime();
        }
        if (!isset($this->updated_at)) {
            $this->updated_at = new \DateTime();
        }
    }
}