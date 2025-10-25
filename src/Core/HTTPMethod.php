<?php

namespace App\Core;

enum HTTPMethod
{
    case GET;
    case POST;
    case PUT;
    case PATCH;
    case DELETE;
    case OPTIONS;
    case HEAD;
}