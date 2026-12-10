<?php

namespace App\Http\Requests;

use App\Models\Category;
use App\Models\Role;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateCategoryRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return in_array($this->user()?->role?->code, [
            Role::ADMIN,
            Role::SUPERVISOR,
        ], true);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $category = $this->route('category');

        return [
            'code' => [
                'sometimes', 'required', 'string', 'max:100',
                Rule::unique(Category::class)->ignore($category),
            ],
            'name' => [
                'sometimes', 'required', 'string', 'max:255',
                Rule::unique(Category::class)->ignore($category),
            ],
        ];
    }
}
