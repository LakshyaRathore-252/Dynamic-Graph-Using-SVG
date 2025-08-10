import React from "react";
import DynamicBarGraph from "./components/DynamicBarGraph";

const series = [
  { value: 88, label: "2015", color: "#A383B2" },
  { value: 75, label: "2016", color: "#C19CA7" },
  { value: 62, label: "2017", color: "#E38E81" },
  { value: 51, label: "2018", color: "#F6D175" },
  { value: 35, label: "2019", color: "#8BC6C6" },
];

export default function App() {
  return (
    <div style={{ padding: 20 , display:"flex", justifyContent:"center", alignItems:"center", height:"80vh"}}>
      <DynamicBarGraph series={series} />
    </div>
  );
}