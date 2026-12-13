"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronDown, Search, SearchX, X } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { faqCategories } from "@/components/faq/faq-data";
import { cn } from "@/lib/utils";

export function FaqBrowser() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [openItems, setOpenItems] = useState<string[]>([]);

  const normalizedQuery = query.trim().toLowerCase();

  const filtered = useMemo(() => {
    return faqCategories
      .filter(
        (category) =>
          activeCategory === null || category.slug === activeCategory,
      )
      .map((category) => ({
        ...category,
        items: category.items.filter(
          (item) =>
            !normalizedQuery ||
            item.question.toLowerCase().includes(normalizedQuery) ||
            item.answer.toLowerCase().includes(normalizedQuery),
        ),
      }))
      .filter((category) => category.items.length > 0);
  }, [activeCategory, normalizedQuery]);

  const resultCount = filtered.reduce(
    (total, category) => total + category.items.length,
    0,
  );

  const totalCount =
    activeCategory === null
      ? faqCategories.reduce((total, category) => total + category.items.length, 0)
      : (faqCategories.find((category) => category.slug === activeCategory)?.items
          .length ?? 0);

  const handleQueryChange = (value: string) => {
    setQuery(value);
    setOpenItems([]);
  };

  const handleCategoryChange = (slug: string | null) => {
    setActiveCategory(slug);
    setOpenItems([]);
  };

  const resetAll = () => {
    setQuery("");
    setActiveCategory(null);
    setOpenItems([]);
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <p className="font-heading text-xs font-bold uppercase tracking-widest text-muted-foreground">
          Categories
        </p>
        <ul className="mt-3 flex flex-col gap-1">
          <li>
            <button
              type="button"
              onClick={() => handleCategoryChange(null)}
              aria-pressed={activeCategory === null}
              className={cn(
                "flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors",
                activeCategory === null
                  ? "bg-primary font-semibold text-primary-foreground shadow-sm shadow-primary/25"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <span>All questions</span>
              <span className="text-xs text-muted-foreground">
                {faqCategories.reduce(
                  (total, category) => total + category.items.length,
                  0,
                )}
              </span>
            </button>
          </li>
          {faqCategories.map((category) => (
            <li key={category.slug}>
              <button
                type="button"
                onClick={() => handleCategoryChange(category.slug)}
                aria-pressed={activeCategory === category.slug}
                className={cn(
                  "flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors",
                  activeCategory === category.slug
                    ? "bg-primary font-semibold text-primary-foreground shadow-sm shadow-primary/25"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <span>{category.title}</span>
                <span className="text-xs text-muted-foreground">
                  {category.items.length}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <div>
        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            value={query}
            onChange={(event) => handleQueryChange(event.target.value)}
            placeholder="Search questions and answers..."
            aria-label="Search frequently asked questions"
            className="h-11 pl-10 pr-10"
          />
          {query && (
            <button
              type="button"
              onClick={() => handleQueryChange("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          )}
        </div>

        <p
          role="status"
          aria-live="polite"
          className="mt-3 text-sm text-muted-foreground"
        >
          Showing {resultCount} of {totalCount} questions
        </p>

        {filtered.length === 0 ? (
          <div className="mt-6 flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card px-6 py-12 text-center shadow-soft">
            <div className="flex size-16 items-center justify-center rounded-full bg-accent text-primary">
              <SearchX aria-hidden="true" className="size-8 stroke-[1.5]" />
            </div>
            <h3 className="mt-4 font-heading text-xl font-bold text-foreground">
              No questions match &quot;{query}&quot;
            </h3>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Try a different keyword, or browse a category. Our support team is
              also happy to help directly.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Button variant="outline" onClick={resetAll}>
                Clear search &amp; filters
              </Button>
              <Button asChild>
                <Link href="/contact-us">Ask support</Link>
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-6 flex flex-col gap-10">
            {filtered.map((category) => {
              const Icon = category.icon;
              return (
                <section
                  key={category.slug}
                  id={category.slug}
                  className="scroll-mt-24"
                >
                  <div className="mb-4 flex flex-wrap items-center gap-3">
                    <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <Icon aria-hidden="true" className="size-4.5" />
                    </span>
                    <div>
                      <h2 className="font-heading text-xl font-bold text-foreground">
                        {category.title}
                      </h2>
                      <p className="text-sm text-muted-foreground">
                        {category.description}
                      </p>
                    </div>
                    <Badge variant="muted" className="ml-auto">
                      {category.items.length} questions
                    </Badge>
                  </div>

                  <Accordion
                    multiple
                    value={openItems}
                    onValueChange={(value) => setOpenItems(value as string[])}
                    className="overflow-hidden rounded-2xl border border-border bg-card py-1 shadow-soft"
                  >
                    {category.items.map((item) => (
                      <AccordionItem key={item.id} value={item.id}>
                        <AccordionTrigger>
                          <span className="text-left">{item.question}</span>
                          <ChevronDown
                            aria-hidden="true"
                            className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-data-panel-open:rotate-180"
                          />
                        </AccordionTrigger>
                        <AccordionPanel>{item.answer}</AccordionPanel>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
