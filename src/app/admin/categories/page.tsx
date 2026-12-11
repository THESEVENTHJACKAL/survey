import { CategoryManager } from "@/components/admin/category-manager";

export const metadata = { title: "Categories" };

export default function CategoriesPage() {
  return (
    <section>
      <h2 className="font-serif text-2xl text-ink">Categories</h2>
      <p className="mt-1 text-sm text-muted">
        Manage the categories available during submission and filtering.
      </p>
      <div className="mt-6">
        <CategoryManager />
      </div>
    </section>
  );
}
