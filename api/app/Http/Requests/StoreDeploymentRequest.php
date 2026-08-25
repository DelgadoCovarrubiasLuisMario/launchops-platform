<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreDeploymentRequest extends FormRequest
{
    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'application' => ['required', 'string', 'exists:applications,slug'],
            'environment' => ['required', Rule::in(['staging', 'production', 'qa'])],
            'version' => ['required', 'string', 'max:40', 'regex:/^v?\d+\.\d+\.\d+$/'],
        ];
    }

    public function messages(): array
    {
        return [
            'version.regex' => 'The version must follow semantic versioning, for example v1.4.2.',
        ];
    }
}
