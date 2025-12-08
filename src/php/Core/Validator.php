<?php

namespace App\Core;

class Validator
{
    public static function sanitizeRichText(string $html): string
    {
        $allowedTags = ['b', 'strong', 'i', 'em', 'u', 'p', 'br', 'ul', 'ol', 'li', 'span', 'blockquote', 'a', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'];
        $allowedAttrs = ['href'];

        $dom = new \DOMDocument();
        libxml_use_internal_errors(true);
        $dom->loadHTML('<?xml encoding="UTF-8">' . $html, LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD);
        libxml_clear_errors();

        $xpath = new \DOMXPath($dom);

        // disallowed tags
        foreach ($xpath->query('//*') as $node) {
            if (!in_array($node->nodeName, $allowedTags)) {
                $node->parentNode->removeChild($node);
                continue;
            }

            // disallowed attributes
            if ($node->hasAttributes()) {
                foreach (iterator_to_array($node->attributes) as $attr) {
                    $name = strtolower($attr->nodeName);
                    $value = strtolower($attr->nodeValue);

                    // dangerous attributes
                    if (!in_array($name, $allowedAttrs) || str_starts_with($value, 'javascript:')) {
                        $node->removeAttribute($name);
                    }
                }
            }
        }

        return $dom->saveHTML();
    }

}