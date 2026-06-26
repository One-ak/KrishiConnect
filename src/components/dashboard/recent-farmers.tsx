import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { FarmerRecord } from "@/lib/types";
import { maskAadhaar } from "@/lib/utils";

export function RecentFarmers({ farmers }: { farmers: FarmerRecord[] }) {
  return (
    <Card className="glass-panel">
      <CardHeader>
        <CardTitle>Recently Added Farmers</CardTitle>
        <CardDescription>
          Newest records synced to the workspace
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Farmer</TableHead>
              <TableHead>Region</TableHead>
              <TableHead>Primary crop</TableHead>
              <TableHead>Aadhaar</TableHead>
              <TableHead>Agent</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {farmers.length ? (
              farmers.map((farmer) => (
                <TableRow key={farmer.id}>
                  <TableCell>
                    <Link
                      className="font-medium text-primary hover:underline"
                      href={`/farmers/${farmer.id}`}
                    >
                      {farmer.full_name}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      {farmer.farmer_code}
                    </p>
                  </TableCell>
                  <TableCell>
                    {farmer.address.village}, {farmer.address.district}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {farmer.crops[0]?.crop_name ?? "Not added"}
                    </Badge>
                  </TableCell>
                  <TableCell>{maskAadhaar(farmer.aadhaar_number)}</TableCell>
                  <TableCell>{farmer.created_by_name}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  className="h-24 text-center text-muted-foreground"
                  colSpan={5}
                >
                  No farmer records are visible for this account yet.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
