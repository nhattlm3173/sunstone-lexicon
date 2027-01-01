"use client";

import { CircleAlert, RotateCw, Search } from "lucide-react";
import { useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { BrandMark } from "@/components/brand-mark";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/ui/layout";
import { Heading, Text } from "@/components/ui/typography";
import styles from "./cabinet-message.module.css";

export function CabinetMessage({ title, hint, retry }: { title: string; hint: string; retry?: () => void }) {
  const reducedMotion = useReducedMotion();
  const Badge = retry ? CircleAlert : Search;
  return (
    <Layout className={styles.message} role={retry ? "alert" : "status"}>
      <m.div
        className={styles.art}
        aria-hidden="true"
        animate={reducedMotion ? undefined : { y: [0, -6, 0, -2, 0], rotate: [0, -5, 3, -1, 0] }}
        transition={{ duration: 0.8, ease: "easeInOut" }}
      >
        <BrandMark compact />
        <Text className={styles.badge}><Badge size={18} /></Text>
      </m.div>
      <Heading as="h3">{title}</Heading>
      <Text as="p">{hint}</Text>
      {retry && <Button type="button" variant="secondary" className={styles.retry} onClick={retry}>
        <RotateCw aria-hidden="true" /> Thử lại
      </Button>}
    </Layout>
  );
}
