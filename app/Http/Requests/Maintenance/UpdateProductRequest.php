<?php

namespace App\Http\Requests\Maintenance;

use App\Models\Category;
use App\Models\Product;
use App\Models\Role;
use App\Models\TrackingType;
use App\Models\Unit;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Validator;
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

    public function after(): array
    {
        return [
            function (\Illuminate\Validation\Validator $validator): void {
                if ($validator->errors()->isNotEmpty()) {
                    return;
                }

                $product = $this->route('product');

                $duplicate = Product::withTrashed()
                    ->where('id', '!=', $product->id)
                    ->where('code', $this->input(
                        'code', $product->code
                    ))
                    ->where('description', $this->input(
                        'description', $product->description
                    ))
                    ->where('unit_id', $this->input(
                        'unit_id', $product->unit_id
                    ))
                    ->where('tracking_type_id', $this->input(
                        'tracking_type_id', $product->tracking_type_id
                    ))
                    ->exists();

                if ($duplicate) {
                    $validator->errors()->add(
                        'code',
                        'A product with the same code, description, unit, and tracking type already exists.'
                    );
                }
            },
        ];
    }

    /*
    -------------------------------------------------------------
    Helpers
    -------------------------------------------------------------
    */
    protected function prepareForValidation(): void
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
