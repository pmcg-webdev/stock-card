<?php

namespace App\Http\Requests\Maintenance;

use App\Models\Category;
use App\Models\Product;
use App\Models\Role;
use App\Models\TrackingType;
use App\Models\Unit;
use App\Rules\TrackingTypeRules;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class StoreProductRequest extends FormRequest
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
        $trackingId = $this->input('tracking_type_id');
        $trackingCode = is_numeric($trackingId) ? TrackingType::whereKey($trackingId)->value('code') : null;
    
        return [
            'code' => ['required', 'string', 'max:60'],

            'description' => ['required', 'string', 'max:180'],

            'category_id' => [
                'bail', 'required', 'integer',
                Rule::exists(Category::class, 'id')->whereNull('deleted_at'),
            ],

            'unit_id' => [
                'bail', 'required', 'integer',
                Rule::exists(Unit::class, 'id')->whereNull('deleted_at'),
            ],

            'tracking_type_id' => [
                'bail', 'required', 'integer',
                Rule::exists(TrackingType::class, 'id')->where(fn ($query) => $query->whereIn('code', [
                    TrackingType::LOT,
                    TrackingType::SERIAL,
                ])),
            ],

            'requires_expiry' => ['required', 'boolean'],

            // OPTIONAL: Lot and Serial Batch Importing
            'lots' => ['sometimes', 'array', 'list', 'max:100'],
            'lots.*' => ['required', 'array:lot_number,expiry_date'],
            'lots.*.lot_number' => ['required', ...TrackingTypeRules::NUMBER],
            'lots.*.expiry_date' => [
                ...TrackingTypeRules::EXPIRY_DATE,
                Rule::prohibitedIf($trackingCode === TrackingType::SERIAL),
            ],

            'serials' => [
                'sometimes', 'array', 'list', 'max:100', 
                Rule::prohibitedIf($trackingCode === TrackingType::LOT)
            ],
            'serials.*' => ['required', 'array:serial_number'],
            'serials.*.serial_number' => ['required', ...TrackingTypeRules::NUMBER, 'distinct:ignore_case'],
            // 'serials.*.lot_id' => ['nullable', 'integer'],
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($validator->errors()->isNotEmpty()) {
                    return;
                }

                $duplicate = Product::withTrashed()
                    ->where('code', $this->input('code'))
                    ->where('description', $this->input('description'))
                    ->where('unit_id', $this->input('unit_id'))
                    ->exists();

                if ($duplicate) {
                    $validator->errors()->add(
                        'code',
                        'A product with the same code, description, and unit already exists.'
                    );
                }
            },
        ];
    }

    public function attributes(): array
    {
        return [
            'code' => 'product code',
            'description' => 'product description',
            'category_id' => 'category',
            'unit_id' => 'unit of measurement',
            'tracking_type_id' => 'tracking type',
            'requires_expiry' => 'expiration requirement',

            // Lots
            'lots' => 'lot entries',
            'lots.*' => 'lot entry',
            'lots.*.lot_number' => 'lot number',
            'lots.*.expiry_date' => 'expiration date',

            // Serials
            'serials' => 'serial entries',
            'serials.*' => 'serial entry',
            'serials.*.serial_number' => 'serial number',
            // 'serials.*.lot_id' => 'associated lot',
        ];
    }

    /*
    -------------------------------------------------------------
    Helpers
    -------------------------------------------------------------
    */
    protected function prepareForValidation(): void
    {
        $trackingId = $this->input('tracking_type_id', $this->route('product')?->tracking_type_id);
        
        // Ensure that serial tracked product will not send any expiry
        if (is_numeric($trackingId) && TrackingType::whereKey($trackingId)->value('code') === TrackingType::SERIAL) {
            $this->merge(['requires_expiry' => false]);
        }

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
