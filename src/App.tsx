import { Resource } from "ra-core";
import { Admin } from "@/components/admin";
import { raAuthProvider } from "wx-frontend-core";
import { dataProvider } from "./dataProvider";
import { i18nProvider } from "./i18nProvider";
import { products } from "./products";
import { categories } from "./categories";
import { orders } from "./orders";
import { customers } from "./customers";
import { reviews } from "./reviews";
import { Dashboard } from "./dashboard/Dashboard";
import { CustomLayout } from "./components/CustomLayout";

function App() {
  return (

    <Admin
      dataProvider={dataProvider}
      authProvider={raAuthProvider}
      i18nProvider={i18nProvider}
      dashboard={Dashboard}
      layout={CustomLayout}
    >
      <Resource {...orders} />
      <Resource {...products} />
      <Resource {...categories} />
      <Resource {...customers} />
      <Resource {...reviews} />
    </Admin>
  );
}

export default App;
