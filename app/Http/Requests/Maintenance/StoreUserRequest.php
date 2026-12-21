<?php

namespace App\Http\Requests\Maintenance;

use App\Models\Role;
use App\Models\User;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class StoreUserRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return in_array($this->user()?->role?->code, [
            Role::ADMIN
        ], true);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required', 'string', 'lowercase', 'email',
                'max:255', Rule::unique(User::class),
            ],
            'role_id' => ['required', 'integer', Rule::exists(Role::class, 'id')],
            'password' => [
                Rule::requiredIf(fn () => blank(config('stockcard.auth.default'))),
                "nullable", "confirmed", Password::defaults()
            ],
        ];
    }
}
