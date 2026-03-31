"use client";

import { useEffect } from "react";
import clarity from "@microsoft/clarity";

export default function ClarityInit() {
  useEffect(() => {
    clarity.init("w4iyns07va"); // your clarity project id
  }, []);

  return null;
}