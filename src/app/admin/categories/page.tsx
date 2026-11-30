import { CategoryManager } from "@/components/admin/category-manager";
import { PageHeader } from "@/components/common/page-header";

export const metadata = { title: "Categories" };

export default function CategoriesPage() {
  return (
    <section>
      <PageHeader
        title="Categories"
        description="Manage the categories available during submission and filtering."
      />
      <CategoryManager />
    </section>
  );
}
