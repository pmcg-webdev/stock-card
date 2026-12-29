<?php

namespace App\Http\Requests\Transaction;

use App\Rules\TrackingTypeRules;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreIncomingRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'product_id' => ['required', 'integer', Rule::exists('products', 'id')],
            'posting_key' => ['required', 'uuid'],
            'transaction_at' => ['required', 'date_format:Y-m-d'],
            'reference' => ['nullable', 'string', 'max:255'],
            'remarks' => ['nullable', 'string'],
            'entries' => ['required', 'array', 'list', 'min:1', 'max:100'],
            'entries.*' => ['required', 'array:lot_number,serial_number,expiry_date,quantity'],
            'entries.*.lot_number' => ['nullable', ...TrackingTypeRules::NUMBER],
            'entries.*.serial_number' => ['nullable', ...TrackingTypeRules::NUMBER],
            'entries.*.expiry_date' => TrackingTypeRules::EXPIRY_DATE,
            'entries.*.quantity' => ['required', 'integer', 'min:1'],
        ];
    }

    public function attributes(): array
    {
        return [
            'product_id' => 'product',
            'entries' => 'stock entries',
            'entries.*.lot_number' => 'lot number',
            'entries.*.serial_number' => 'serial number',
            'entries.*.expiry_date' => 'expiration date',
            'entries.*.quantity' => 'quantity',
            'transaction_at' => 'transaction date',
        ];
    }
}
