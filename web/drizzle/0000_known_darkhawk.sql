CREATE TABLE "admin" (
	"Admin_id" serial PRIMARY KEY NOT NULL,
	"username" varchar(255) NOT NULL,
	"password" varchar(255) NOT NULL,
	CONSTRAINT "admin_username_unique" UNIQUE("username")
);
--> statement-breakpoint
CREATE TABLE "division" (
	"division_id" serial PRIMARY KEY NOT NULL,
	"division_nom" varchar(255) NOT NULL,
	"division_responsable" varchar(255) NOT NULL,
	"password" varchar(255) NOT NULL,
	CONSTRAINT "division_division_responsable_unique" UNIQUE("division_responsable")
);
--> statement-breakpoint
CREATE TABLE "documentpath" (
	"document_id" serial PRIMARY KEY NOT NULL,
	"document_path" varchar(255) NOT NULL,
	"task_id" integer NOT NULL,
	"hist_id" integer
);
--> statement-breakpoint
CREATE TABLE "historique" (
	"hist_id" serial PRIMARY KEY NOT NULL,
	"description" text NOT NULL,
	"change_date" timestamp DEFAULT now() NOT NULL,
	"dochistorique_path" varchar(255),
	"task_id" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "status" (
	"state_id" serial PRIMARY KEY NOT NULL,
	"statut" varchar(255) NOT NULL,
	"date_changed" timestamp DEFAULT now() NOT NULL,
	"task_id" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "task" (
	"task_id" serial PRIMARY KEY NOT NULL,
	"task_name" varchar(255) NOT NULL,
	"description" varchar(255),
	"due_date" date NOT NULL,
	"fin_date" date,
	"division_id" integer NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "documentpath" ADD CONSTRAINT "documentpath_task_id_task_task_id_fk" FOREIGN KEY ("task_id") REFERENCES "public"."task"("task_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "documentpath" ADD CONSTRAINT "documentpath_hist_id_historique_hist_id_fk" FOREIGN KEY ("hist_id") REFERENCES "public"."historique"("hist_id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "historique" ADD CONSTRAINT "historique_task_id_task_task_id_fk" FOREIGN KEY ("task_id") REFERENCES "public"."task"("task_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "status" ADD CONSTRAINT "status_task_id_task_task_id_fk" FOREIGN KEY ("task_id") REFERENCES "public"."task"("task_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task" ADD CONSTRAINT "task_division_id_division_division_id_fk" FOREIGN KEY ("division_id") REFERENCES "public"."division"("division_id") ON DELETE cascade ON UPDATE no action;