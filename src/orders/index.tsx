import { ResourceProps } from "ra-core";
import { Clock } from "lucide-react";
import { OrderList } from "./OrderList";
import { OrderEdit } from "./OrderEdit";

export const orders: ResourceProps = {
  name: "services",
  list: OrderList,
  edit: OrderEdit,
  recordRepresentation: "reference",
  icon: Clock,
};
