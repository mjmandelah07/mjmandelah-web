"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useState } from "react";
import { api, qs } from "@/lib/api";
import { isManager, type Page, type Product } from "@/lib/models";
import { ProductForm } from "@/components/product-form";
import { useSession } from "@/components/session";
import { Button, Card, ConfirmModal, DataTable, Modal, Money, Notice, PageHeader, Pager, Status, TableSkeleton, TextLink, fieldClass } from "@/components/ui";

function ProductList() {
  const params = useSearchParams();
  const router = useRouter();
  const { user } = useSession();
  const manager = user ? isManager(user.role) : false;
  const [adding, setAdding] = useState(false);
  const [search, setSearch] = useState("");
  const [lowStock, setLowStock] = useState(params.get("lowStock") === "1");
  const [store, setStore] = useState("");
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<Page<Product> | null>(null);
  const [error, setError] = useState("");
  const [pendingDelete, setPendingDelete] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  function load(nextPage = page, nextSearch = search, nextLow = lowStock, nextStore = store) {
    setError("");
    api<Page<Product>>(`/products${qs({ search: nextSearch, lowStock: nextLow || undefined, store: nextStore || undefined, page: nextPage, pageSize: 20 })}`)
      .then(setRows)
      .catch((caught) => setError(caught instanceof Error ? caught.message : "Could not load products"));
  }

  useEffect(() => {
    load(1, "", params.get("lowStock") === "1");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function removeProduct() {
    if (!pendingDelete) return;
    setDeleting(true);
    setError("");
    try {
      await api(`/products/${pendingDelete.id}`, { method: "DELETE" });
      setPendingDelete(null);
      load(page);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not delete the product");
      setPendingDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  function onSearch(event: FormEvent) {
    event.preventDefault();
    setPage(1);
    load(1);
  }

  return (
    <div>
      <PageHeader
        title="Products"
        description="What is on the shelf, the price, and how many are left."
        action={
          manager ? (
            <Button type="button" onClick={() => setAdding(true)}>Add product</Button>
          ) : null
        }
      />
      <Card>
        <form className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center" onSubmit={onSearch}>
          <input className={fieldClass} placeholder="Search name or SKU" value={search} onChange={(event) => setSearch(event.target.value)} />
          <select
            className={fieldClass}
            aria-label="Store"
            value={store}
            onChange={(event) => {
              const next = event.target.value;
              setStore(next);
              setPage(1);
              load(1, search, lowStock, next);
            }}
          >
            <option value="">Wholesale and retail</option>
            <option value="WHOLESALE">Wholesale only</option>
            <option value="RETAIL">Retail only</option>
          </select>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={lowStock}
              onChange={(event) => {
                setLowStock(event.target.checked);
                setPage(1);
                load(1, search, event.target.checked);
              }}
            />
            Low stock
          </label>
          <Button type="submit" tone="paper">Search</Button>
        </form>
        {error ? <Notice>{error}</Notice> : null}
        <DataTable
          rows={rows?.data ?? []}
          rowKey={(row) => row.id}
          loading={rows === null && !error}
          empty={store === "WHOLESALE" ? "No packs in the wholesale store." : store === "RETAIL" ? "No pieces on the retail counter." : "No products yet."}
          columns={[
            {
              key: "name",
              label: "Product",
              render: (row) => (
                <div>
                  <TextLink href={`/products/${row.id}`}>{row.name}</TextLink>
                  <p className="text-xs text-muted">{row.sku}</p>
                </div>
              ),
            },
            { key: "category", label: "Category", render: (row) => row.category.name },
            { key: "packs", label: "Wholesale", render: (row) => <span className="num">{row.wholesaleOnHand} packs</span> },
            { key: "qty", label: "Retail", render: (row) => <span className="num">{row.quantityOnHand} {row.unit}</span> },
            { key: "retail", label: "Piece price", render: (row) => <Money amount={row.retailPrice} /> },
            { key: "stock", label: "Stock", render: (row) => (row.isLowStock ? <Status value="LOW" /> : "Ok") },
            ...(manager
              ? [{
                  key: "delete",
                  label: "",
                  render: (row: Product) => (
                    <button className="text-sm font-semibold text-danger" type="button" onClick={() => setPendingDelete(row)}>
                      Delete
                    </button>
                  ),
                }]
              : []),
          ]}
        />
        {rows ? (
          <Pager
            meta={rows.meta}
            onPage={(next) => {
              setPage(next);
              load(next);
            }}
          />
        ) : null}
      </Card>
      <ConfirmModal
        open={Boolean(pendingDelete)}
        title="Delete product"
        message={pendingDelete ? `Delete ${pendingDelete.name}? It leaves the catalog. Receipts that already include it stay as they are.` : ""}
        pending={deleting}
        onConfirm={removeProduct}
        onClose={() => setPendingDelete(null)}
      />
      <Modal open={adding} title="New product" eyebrow="Catalog" wide onClose={() => setAdding(false)}>
        <ProductForm
          onSaved={(product) => {
            setAdding(false);
            router.push(`/products/${product.id}`);
          }}
        />
      </Modal>
    </div>
  );
}

function ProductsFallback() {
  return (
    <div>
      <PageHeader title="Products" description="What is on the shelf, the price, and how many are left." />
      <Card>
        <TableSkeleton labels={["Product", "Category", "Wholesale", "Retail", "Piece price", "Stock"]} />
      </Card>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<ProductsFallback />}>
      <ProductList />
    </Suspense>
  );
}
