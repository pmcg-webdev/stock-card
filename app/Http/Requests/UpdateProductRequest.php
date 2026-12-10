<?php

namespace App\Http\Requests;

use App\Models\Category;
use App\Models\Role;
use App\Models\TrackingType;
use App\Models\Unit;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Str;

class UpdateProductRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return in_array($this->user()?->role?->code, [
            Role::ADMIN, Role::SUPERVISOR,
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
            'code' => ['sometimes', 'required', 'string', 'max:100'],

            'description' => ['sometimes', 'required', 'string', 'max:255'],

            'category_id' => [
                'bail', 'sometimes', 'required', 'integer',
                Rule::exists(Category::class, 'id')->whereNull('deleted_at'),
            ],

            'unit_id' => [
                'bail', 'sometimes', 'required', 'integer',
                Rule::exists(Unit::class, 'id')->whereNull('deleted_at'),
            ],

            'tracking_type_id' => [
                'bail',
                'sometimes',
                'required',
                'integer',
                Rule::exists(TrackingType::class, 'id')->where(fn ($query) => $query->whereIn('code', [
                    TrackingType::LOT,
                    TrackingType::SERIAL,
                ])),
            ],

            'requires_expiry' => ['sometimes', 'required', 'boolean'],
        ];
    }

    /*
    -------------------------------------------------------------
    Helpers
    -------------------------------------------------------------
    */
    protected function checkValidation(): void
    {
        if (is_string($this->input('code'))) {
            $this->merge([
                'code' => trim($this->input('code')),
            ]);
        }

        if (is_string($this->input('description'))) {
            $this->merge([
                'description' => Str::squish(
                    $this->input('description')
                ),
            ]);
        }
    }
}
