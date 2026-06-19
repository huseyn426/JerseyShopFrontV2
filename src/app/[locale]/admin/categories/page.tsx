"use client";

import React, { useState, useEffect } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import {
  Plus,
  Pencil,
  Trash2,
  FolderOpen,
  X,
  AlertTriangle,
  Loader2,
  Tag,
  Link as LinkIcon,
  AlignLeft,
  Image as ImageIcon,
} from "lucide-react";
import {
  useCreateCategory,
  useUpdateCategory,
  useDeleteCategory,
} from "@/hooks/useAdminMutations";
import { useCategories } from "@/hooks/useCategories";
import { CategoryDto } from "@/types/api.generated";
import DataTable from "@/components/ui/admin-atoms/DataTable";

interface CategoryFormInput {
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
}

export default function CategoriesPage() {
  const { data: categoriesResponse, isLoading, isError } = useCategories();
  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();
  const deleteMutation = useDeleteCategory();

  // List of active categories
  const categories = categoriesResponse?.data || [];

  // Modal Dialog states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryDto | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // react-hook-form initialization
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<CategoryFormInput>({
    defaultValues: {
      name: "",
      slug: "",
      description: "",
      imageUrl: "",
    },
  });

  const categoryName = watch("name");

  // Auto-generate slug from name during creation
  useEffect(() => {
    if (!editingCategory && categoryName) {
      const generatedSlug = categoryName
        .toLowerCase()
        .trim()
        .replace(/[а-яё]/gi, (m) => {
          // Quick cyrillic transliteration for Russian name inputs
          const ru = "а б в г д е ё ж з и й к л м н о п р с т у ф х ц ч ш щ ъ ы ь э ю я";
          const en = "a b v g d e yo zh z i y k l m n o p r s t u f kh ts ch sh shch '' y '' e yu ya";
          const ruArr = ru.split(" ");
          const enArr = en.split(" ");
          const idx = ruArr.indexOf(m.toLowerCase());
          return idx !== -1 ? enArr[idx] : m;
        })
        .replace(/[^a-z0-9\s-]/g, "") // remove special chars
        .replace(/\s+/g, "-") // replace spaces with dashes
        .replace(/-+/g, "-"); // remove duplicate dashes
      setValue("slug", generatedSlug, { shouldValidate: true });
    }
  }, [categoryName, editingCategory, setValue]);

  // Open modal for Create Category
  const handleCreateClick = () => {
    setEditingCategory(null);
    reset({
      name: "",
      slug: "",
      description: "",
      imageUrl: "",
    });
    setIsFormOpen(true);
  };

  // Open modal for Edit Category
  const handleEditClick = (category: CategoryDto) => {
    setEditingCategory(category);
    reset({
      name: category.name || "",
      slug: category.slug || "",
      description: category.description || "",
      imageUrl: category.imageUrl || "",
    });
    setIsFormOpen(true);
  };

  // Trigger Delete confirmation dialog
  const handleDeleteClick = (id: string) => {
    setDeleteConfirmId(id);
  };

  // Confirm delete mutation
  const handleConfirmDelete = async () => {
    if (deleteConfirmId) {
      try {
        await deleteMutation.mutateAsync(deleteConfirmId);
      } catch (error: any) {
        const errorMsg = error.response?.data?.message || error.message || "Ошибка при удалении категории";
        toast.error(errorMsg);
      } finally {
        setDeleteConfirmId(null);
      }
    }
  };

  // Handle Form submit (Create or Update)
  const onSubmit = async (data: CategoryFormInput) => {
    if (editingCategory) {
      await updateMutation.mutateAsync({
        id: editingCategory.id,
        dto: {
          name: data.name,
          slug: data.slug,
          description: data.description || null,
          imageUrl: data.imageUrl || null,
          isActive: editingCategory.isActive,
        },
      });
    } else {
      await createMutation.mutateAsync({
        name: data.name,
        slug: data.slug,
        description: data.description || null,
        imageUrl: data.imageUrl || null,
      });
    }
    setIsFormOpen(false);
  };

  // Define columns for Reusable DataTable
  const columns: ColumnDef<CategoryDto>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <input
          type="checkbox"
          checked={table.getIsAllPageRowsSelected()}
          onChange={table.getToggleAllRowsSelectedHandler()}
          className="h-4 w-4 rounded border-slate-700 bg-slate-800 text-indigo-600 focus:ring-indigo-500 focus:ring-offset-slate-900 cursor-pointer"
        />
      ),
      cell: ({ row }) => (
        <input
          type="checkbox"
          checked={row.getIsSelected()}
          onChange={row.getToggleSelectedHandler()}
          className="h-4 w-4 rounded border-slate-700 bg-slate-800 text-indigo-600 focus:ring-indigo-500 focus:ring-offset-slate-900 cursor-pointer"
        />
      ),
    },
    {
      accessorKey: "name",
      header: "Название",
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-red-50 border border-red-100 text-red-650">
            <FolderOpen className="h-4 w-4" />
          </div>
          <span className="font-bold text-slate-900">{row.original.name}</span>
        </div>
      ),
    },
    {
      accessorKey: "slug",
      header: "Slug",
      cell: ({ row }) => (
        <span className="font-mono text-xs text-slate-600 bg-slate-50 px-2 py-1 rounded-md border border-slate-150">
          {row.original.slug}
        </span>
      ),
    },
    {
      accessorKey: "description",
      header: "Описание",
      cell: ({ row }) => (
        <span className="text-slate-500 max-w-xs truncate block">
          {row.original.description || "—"}
        </span>
      ),
    },
    {
      id: "actions",
      header: "Действия",
      cell: ({ row }) => {
        const category = row.original;
        return (
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleEditClick(category)}
              title="Редактировать"
              className="p-2 rounded-lg border border-slate-200 bg-white text-slate-400 hover:text-slate-900 hover:border-slate-400 transition-all cursor-pointer"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              onClick={() => handleDeleteClick(category.id)}
              title="Удалить"
              className="p-2 rounded-lg border border-slate-200 bg-white text-slate-400 hover:text-red-600 hover:border-red-200 transition-all cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        );
      },
      size: 100,
    },
  ];

  return (
    <div className="space-y-6 bg-slate-50 p-6 rounded-2xl border border-slate-100">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-xl font-black text-slate-900 uppercase tracking-widest">Категории товаров</h1>
          <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">
            Управление и структура каталога футбольной экипировки
          </p>
        </div>

        <button
          onClick={handleCreateClick}
          className="flex items-center justify-center gap-2 px-5 py-3.5 bg-slate-900 hover:bg-red-655 text-white text-xs font-bold uppercase tracking-widest rounded-xl transition-all duration-300 shadow-xs cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Создать категорию</span>
        </button>
      </div>

      {/* Categories Table */}
      {isError ? (
        <div className="p-8 border border-red-200 bg-red-50 text-center text-red-700 rounded-2xl text-xs font-bold uppercase tracking-wider">
          Произошла ошибка при загрузке категорий. Пожалуйста, перезагрузите страницу.
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={categories}
          isLoading={isLoading}
          pageCount={1}
          pageIndex={0}
          pageSize={10}
        />
      )}

      {/* Create / Edit Form Modal Dialog */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs"
            onClick={() => setIsFormOpen(false)}
          />

          {/* Modal Container */}
          <div className="relative w-full max-w-lg bg-white border border-slate-100 rounded-2xl p-6 shadow-xl animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">
                {editingCategory ? "Редактировать категорию" : "Добавить категорию"}
              </h3>
              <button
                onClick={() => setIsFormOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Name field */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Tag className="h-3.5 w-3.5 text-slate-405" />
                  <span>Название категории *</span>
                </label>
                <input
                  type="text"
                  placeholder="например, Бутсы"
                  {...register("name", { required: "Название обязательно к заполнению", minLength: { value: 2, message: "Минимум 2 символа" } })}
                  className="w-full bg-white border border-slate-200 text-gray-955 placeholder-gray-400 rounded-xl px-4 py-3 text-xs outline-hidden focus:border-slate-900 transition-colors"
                />
                {errors.name && <span className="text-[10px] text-red-600 font-bold uppercase tracking-wider block">{errors.name.message}</span>}
              </div>

              {/* Slug field */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <LinkIcon className="h-3.5 w-3.5 text-slate-405" />
                  <span>Slug URL *</span>
                </label>
                <input
                  type="text"
                  placeholder="boots"
                  {...register("slug", { required: "Slug обязателен к заполнению", minLength: { value: 2, message: "Минимум 2 символа" } })}
                  className="w-full bg-white border border-slate-200 text-gray-955 placeholder-gray-400 rounded-xl px-4 py-3 text-xs outline-hidden focus:border-slate-900 transition-colors font-mono"
                />
                {errors.slug && <span className="text-[10px] text-red-600 font-bold uppercase tracking-wider block">{errors.slug.message}</span>}
              </div>

              {/* Description field */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <AlignLeft className="h-3.5 w-3.5 text-slate-405" />
                  <span>Описание</span>
                </label>
                <textarea
                  placeholder="Добавьте краткое описание категории..."
                  rows={3}
                  {...register("description")}
                  className="w-full bg-white border border-slate-200 text-gray-955 placeholder-gray-400 rounded-xl px-4 py-3 text-xs outline-hidden focus:border-slate-900 transition-colors resize-none"
                />
              </div>

              {/* Image URL field */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <ImageIcon className="h-3.5 w-3.5 text-slate-405" />
                  <span>Ссылка на картинку</span>
                </label>
                <input
                  type="text"
                  placeholder="https://example.com/image.jpg"
                  {...register("imageUrl")}
                  className="w-full bg-white border border-slate-200 text-gray-955 placeholder-gray-400 rounded-xl px-4 py-3 text-xs outline-hidden focus:border-slate-900 transition-colors"
                />
              </div>

              {/* Action buttons */}
              <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4 mt-6">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-5 py-3 border border-slate-200 hover:border-slate-950 rounded-xl text-xs font-bold text-slate-700 uppercase tracking-wider transition-colors cursor-pointer bg-white"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                  className="flex items-center gap-2 px-8 py-3 bg-slate-900 hover:bg-red-655 text-white text-xs font-bold uppercase tracking-widest rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {(createMutation.isPending || updateMutation.isPending) && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  <span>Сохранить</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Alert Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs"
            onClick={() => setDeleteConfirmId(null)}
          />

          {/* Dialog Container */}
          <div className="relative w-full max-w-md bg-white border border-slate-100 rounded-2xl p-6 shadow-xl">
            <div className="flex items-start gap-4">
              <div className="flex items-center justify-center h-10 w-10 rounded-full bg-red-50 border border-red-100 text-red-600 shrink-0">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div className="space-y-1.5">
                <h4 className="text-sm font-black text-slate-900 uppercase tracking-wider">Удалить категорию?</h4>
                <p className="text-xs text-slate-500 leading-relaxed font-medium">
                  Вы уверены, что хотите безвозвратно удалить эту категорию? Товары, относящиеся к этой категории, не будут удалены, но могут остаться без категории.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 mt-6 border-t border-slate-100 pt-4">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-5 py-3 border border-slate-200 hover:border-slate-950 rounded-xl text-xs font-bold text-slate-700 uppercase tracking-wider transition-colors cursor-pointer bg-white"
              >
                Отмена
              </button>
              <button
                onClick={handleConfirmDelete}
                disabled={deleteMutation.isPending}
                className="flex items-center gap-2 px-8 py-3 bg-red-600 hover:bg-red-655 text-white text-xs font-bold uppercase tracking-widest rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
              >
                {deleteMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Удалить</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
