"use client";

import { Search, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { ExportMenu } from "@/components/farmers/export-menu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { irrigationTypes, problemTags, states } from "@/lib/data/options";
import type { FarmerRecord } from "@/lib/types";
import { maskAadhaar } from "@/lib/utils";

export function FarmerDirectory({ farmers }: { farmers: FarmerRecord[] }) {
  const [query, setQuery] = useState("");
  const [state, setState] = useState("all");
  const [crop, setCrop] = useState("all");
  const [irrigation, setIrrigation] = useState("all");
  const [problem, setProblem] = useState("all");

  const cropOptions = useMemo(
    () => Array.from(new Set(farmers.flatMap((farmer) => farmer.crops.map((item) => item.crop_name)))),
    [farmers],
  );

  const filteredFarmers = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return farmers.filter((farmer) => {
      const matchesSearch =
        !normalized ||
        farmer.full_name.toLowerCase().includes(normalized) ||
        farmer.phone.includes(normalized) ||
        farmer.farmer_code.toLowerCase().includes(normalized) ||
        (farmer.distributor_name ?? "").toLowerCase().includes(normalized) ||
        (farmer.retailer_name ?? "").toLowerCase().includes(normalized) ||
        (farmer.aadhaar_number ?? "").includes(normalized);
      const matchesState = state === "all" || farmer.address.state === state;
      const matchesCrop = crop === "all" || farmer.crops.some((item) => item.crop_name === crop);
      const matchesIrrigation =
        irrigation === "all" || farmer.agricultural_detail.irrigation_type === irrigation;
      const matchesProblem =
        problem === "all" || farmer.problems.some((item) => item.problem_type === problem);
      return matchesSearch && matchesState && matchesCrop && matchesIrrigation && matchesProblem;
    });
  }, [crop, farmers, irrigation, problem, query, state]);

  return (
    <Card className="glass-panel overflow-hidden">
      <CardHeader className="gap-4">
        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <div>
            <CardTitle>Farmer Directory</CardTitle>
            <CardDescription>Search, filter, inspect, and export farmer records</CardDescription>
          </div>
          <ExportMenu farmers={filteredFarmers} />
        </div>
        <div className="grid min-w-0 gap-3 md:grid-cols-[minmax(0,1.4fr)_repeat(4,minmax(0,1fr))]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Search name, phone, Aadhaar, farmer code, distributor, or retailer"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <Select value={state} onChange={(event) => setState(event.target.value)}>
            <option value="all">All states</option>
            {states.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
          <Select value={crop} onChange={(event) => setCrop(event.target.value)}>
            <option value="all">All crops</option>
            {cropOptions.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
          <Select value={irrigation} onChange={(event) => setIrrigation(event.target.value)}>
            <option value="all">All irrigation</option>
            {irrigationTypes.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
          <Select value={problem} onChange={(event) => setProblem(event.target.value)}>
            <option value="all">All problems</option>
            {problemTags.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-3 flex items-center gap-2 text-sm text-muted-foreground">
          <SlidersHorizontal className="size-4" />
          Showing {filteredFarmers.length} of {farmers.length} records
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Region</TableHead>
              <TableHead>Crops</TableHead>
              <TableHead>Irrigation</TableHead>
              <TableHead>Problems</TableHead>
              <TableHead>Aadhaar</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredFarmers.map((farmer) => (
              <TableRow key={farmer.id}>
                <TableCell>
                  <div className="font-medium">{farmer.full_name}</div>
                  <div className="text-xs text-muted-foreground">{farmer.farmer_code}</div>
                </TableCell>
                <TableCell>{farmer.phone}</TableCell>
                <TableCell>
                  {farmer.address.village}, {farmer.address.district}
                </TableCell>
                <TableCell>
                  <div className="flex max-w-48 flex-wrap gap-1">
                    {farmer.crops.slice(0, 3).map((item) => (
                      <Badge key={item.crop_name} variant="secondary">
                        {item.crop_name}
                      </Badge>
                    ))}
                  </div>
                </TableCell>
                <TableCell>{farmer.agricultural_detail.irrigation_type}</TableCell>
                <TableCell>
                  <div className="max-w-44 truncate">
                    {farmer.problems.map((item) => item.problem_type).join(", ") || "None"}
                  </div>
                </TableCell>
                <TableCell>{maskAadhaar(farmer.aadhaar_number)}</TableCell>
                <TableCell className="text-right">
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/farmers/${farmer.id}`}>Open</Link>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
