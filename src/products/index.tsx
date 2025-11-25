import { ResourceProps } from "ra-core";
import { ProductList } from "./ProductList";
import { ProductEdit } from "./ProductEdit";
import { ProductCreate } from "./ProductCreate";
import { CheckCircle } from "lucide-react";

export const products: ResourceProps = {
  name: "Verifications",
  list: ProductList,
  edit: ProductEdit,
  create: ProductCreate,
  recordRepresentation: "reference",
  icon: CheckCircle,
};
