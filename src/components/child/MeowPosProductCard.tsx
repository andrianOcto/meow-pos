import { Icon } from "@iconify/react/dist/iconify.js";

export interface MeowPosProduct {
  id: string;
  name: string;
  price: number;
  category: string;
  emoji: string;
  stock: number;
  sku: string;
  color?: string;
}

interface MeowPosProductCardProps {
  product: MeowPosProduct;
  onAdd: (product: MeowPosProduct) => void;
}

const MeowPosProductCard = ({ product, onAdd }: MeowPosProductCardProps) => {
  const outOfStock = product.stock <= 0;
  const lowStock = product.stock > 0 && product.stock <= 5;

  const formatRupiah = (n: number) =>
    "Rp " + n.toLocaleString("id-ID");

  return (
    <button
      type="button"
      className={`meow-pos-product ${outOfStock ? "meow-pos-product--out" : ""}`}
      onClick={() => !outOfStock && onAdd(product)}
      disabled={outOfStock}
      style={product.color ? { borderColor: product.color } : undefined}
    >
      <div
        className="meow-pos-product__icon"
        style={
          product.color
            ? { background: product.color + "20", color: product.color }
            : undefined
        }
      >
        <span>{product.emoji}</span>
        {lowStock && !outOfStock && (
          <span className="meow-pos-product__badge meow-pos-product__badge--low">
            Sisa {product.stock}
          </span>
        )}
        {outOfStock && (
          <span className="meow-pos-product__badge meow-pos-product__badge--out">
            Habis
          </span>
        )}
      </div>
      <div className="meow-pos-product__body">
        <div className="meow-pos-product__name">{product.name}</div>
        <div className="meow-pos-product__sku">{product.sku}</div>
        <div className="meow-pos-product__price">{formatRupiah(product.price)}</div>
      </div>
      {!outOfStock && (
        <div className="meow-pos-product__add">
          <Icon icon="solar:add-circle-bold" />
        </div>
      )}
    </button>
  );
};

export default MeowPosProductCard;
