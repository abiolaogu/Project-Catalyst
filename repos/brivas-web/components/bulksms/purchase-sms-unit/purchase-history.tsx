import React from "react";
import { DataTableDemo } from "./taable";

type Props = {};

const Purchasehistory = (props: Props) => {
  return (
    <div className="bg-white rounded-xl shadow-md my-16 p-8 mx-7">
      <DataTableDemo />
    </div>
  );
};

export default Purchasehistory;
