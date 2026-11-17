import { Link, type LinkComponentProps } from "@tanstack/react-router";
import { Fragment } from "react";

export interface BreadcrumbItem {
	label: string;
	// Where the item links to. The last item is the current page and has no link.
	link?: Pick<LinkComponentProps, "to" | "params">;
	// Runs when the link is clicked, for example to leave edit mode
	onClick?: () => void;
}

interface BreadcrumbProps {
	items: BreadcrumbItem[];
}

// "Patients > Patient Profile > Meal Plan" at the top of a page
export function Breadcrumb({ items }: BreadcrumbProps) {
	return (
		<nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
			<ol className="flex flex-wrap items-center gap-1.5">
				{items.map((item, index) => {
					const isLast = index === items.length - 1;

					return (
						<Fragment key={item.label}>
							<li>
								{item.link && !isLast ? (
									<Link
										{...item.link}
										onClick={item.onClick}
										className="hover:text-foreground hover:underline"
									>
										{item.label}
									</Link>
								) : (
									<span
										aria-current={isLast ? "page" : undefined}
										className="font-medium text-foreground"
									>
										{item.label}
									</span>
								)}
							</li>
							{!isLast && <li aria-hidden="true">&gt;</li>}
						</Fragment>
					);
				})}
			</ol>
		</nav>
	);
}
