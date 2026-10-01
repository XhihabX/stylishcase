import os

path = "backend/app/Http/Controllers/API/ProductController.php"
with open(path, "r") as f:
    content = f.read()

# 1. Update filter
content = content.replace("->when($request->status, fn($q) => $q->where('status', $request->status))", "->when($request->status, fn($q) => $q->where('status', $request->status))\n            ->when($request->has('is_pos_active'), fn($q) => $q->where('is_pos_active', filter_var($request->is_pos_active, FILTER_VALIDATE_BOOLEAN)))\n            ->when($request->has('is_ecom_active'), fn($q) => $q->where('is_ecom_active', filter_var($request->is_ecom_active, FILTER_VALIDATE_BOOLEAN)))")

# 2. Add to store validation
content = content.replace("'status'           => ['required', 'in:draft,active,inactive,archived'],", "'status'           => ['required', 'in:draft,active,inactive,archived'],\n            'is_pos_active'    => ['boolean'],\n            'is_ecom_active'   => ['boolean'],")

# 3. Add to store insert
content = content.replace("'status' => $data['status'],", "'status' => $data['status'],\n                'is_pos_active' => $data['is_pos_active'] ?? true,\n                'is_ecom_active' => $data['is_ecom_active'] ?? true,")

# 4. Add to update validation
content = content.replace("'status'           => ['sometimes', 'required', 'in:draft,active,inactive,archived'],", "'status'           => ['sometimes', 'required', 'in:draft,active,inactive,archived'],\n            'is_pos_active'    => ['sometimes', 'boolean'],\n            'is_ecom_active'   => ['sometimes', 'boolean'],")

# 5. Add to update logic
content = content.replace("$product->status = $data['status'] ?? $product->status;", "$product->status = $data['status'] ?? $product->status;\n        if (isset($data['is_pos_active'])) $product->is_pos_active = $data['is_pos_active'];\n        if (isset($data['is_ecom_active'])) $product->is_ecom_active = $data['is_ecom_active'];")

# 6. Update toggleStatus
old_toggle = """    public function toggleStatus(Product $product): JsonResponse
    {
        // Toggle between active and disabled (or active and inactive if disabled is not in enum, plan says "Status Toggles (Active / Disabled)" but model has draft,active,inactive,archived. Let's toggle active/inactive).
        $product->status = $product->status === 'active' ? 'inactive' : 'active';
        $product->save();
        
        return response()->json([
            'success' => true,
            'message' => 'Product status updated to ' . $product->status,
            'data' => $product
        ]);
    }"""

new_toggle = """    public function toggleStatus(Illuminate\Http\Request $request, Product $product): JsonResponse
    {
        $channel = $request->input('channel');
        
        if ($channel === 'pos') {
            $product->is_pos_active = !$product->is_pos_active;
        } elseif ($channel === 'ecom') {
            $product->is_ecom_active = !$product->is_ecom_active;
        } else {
            $product->status = $product->status === 'active' ? 'inactive' : 'active';
        }
        
        $product->save();
        
        return response()->json([
            'success' => true,
            'message' => 'Product status updated.',
            'data' => $product
        ]);
    }"""

content = content.replace(old_toggle, new_toggle)

with open(path, "w") as f:
    f.write(content)
print("Updated ProductController successfully")
