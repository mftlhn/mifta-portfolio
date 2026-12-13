"use client";

import { PortfolioContent } from "@/lib/portfolio-data";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

import { Input } from "@/components/ui/input";

import { Label } from "@/components/ui/label";

import { Textarea } from "@/components/ui/textarea";

import TagInput from "./TagInput";

type Props = {
  value: PortfolioContent;
  onChange: (value: PortfolioContent) => void;
};

export default function CmsProfileForm({
  value,
  onChange,
}: Props) {
  const updateField = <
    K extends keyof PortfolioContent
  >(
    key: K,
    fieldValue: PortfolioContent[K]
  ) => {
    onChange({
      ...value,
      [key]: fieldValue,
    });
  };

  return (
    <Card>

      <CardHeader>

        <CardTitle>
          General Information
        </CardTitle>

        <CardDescription>
          Basic information shown on your portfolio.
        </CardDescription>

      </CardHeader>

      <CardContent className="space-y-6">

        {/* Full Name */}

        <div className="space-y-2">

          <Label htmlFor="fullName">
            Full Name
          </Label>

          <Input
            id="fullName"
            value={value.fullName}
            onChange={(e) =>
              updateField(
                "fullName",
                e.target.value
              )
            }
          />

        </div>

        {/* Role */}

        <div className="space-y-2">

          <Label htmlFor="role">
            Role
          </Label>

          <Input
            id="role"
            value={value.role}
            onChange={(e) =>
              updateField(
                "role",
                e.target.value
              )
            }
          />

        </div>

        {/* Location */}

        <div className="space-y-2">

          <Label htmlFor="location">
            Location
          </Label>

          <Input
            id="location"
            value={value.location}
            onChange={(e) =>
              updateField(
                "location",
                e.target.value
              )
            }
          />

        </div>

        {/* Availability */}

        <div className="space-y-2">

          <Label htmlFor="availability">
            Availability
          </Label>

          <Input
            id="availability"
            placeholder="Open to work"
            value={value.availability ?? ""}
            onChange={(e) =>
              updateField(
                "availability",
                e.target.value
              )
            }
          />

          <p className="text-xs text-muted-foreground">
            Shown as a badge in the hero. Leave empty to hide.
          </p>

        </div>

        {/* CV URL */}

        <div className="space-y-2">

          <Label htmlFor="cvUrl">
            CV / Resume URL
          </Label>

          <Input
            id="cvUrl"
            placeholder="/assets/cv.pdf or https://..."
            value={value.cvUrl ?? ""}
            onChange={(e) =>
              updateField(
                "cvUrl",
                e.target.value
              )
            }
          />

          <p className="text-xs text-muted-foreground">
            Local path or https link. Leave empty to hide the Download CV
            button.
          </p>

        </div>

        {/* GitHub */}

        <div className="space-y-2">

          <Label htmlFor="githubUrl">
            GitHub URL
          </Label>

          <Input
            id="githubUrl"
            placeholder="https://github.com/username"
            value={value.githubUrl ?? ""}
            onChange={(e) =>
              updateField(
                "githubUrl",
                e.target.value
              )
            }
          />

        </div>

        {/* LinkedIn */}

        <div className="space-y-2">

          <Label htmlFor="linkedinUrl">
            LinkedIn URL
          </Label>

          <Input
            id="linkedinUrl"
            placeholder="https://www.linkedin.com/in/username"
            value={value.linkedinUrl ?? ""}
            onChange={(e) =>
              updateField(
                "linkedinUrl",
                e.target.value
              )
            }
          />

          <p className="text-xs text-muted-foreground">
            Leave empty to hide the LinkedIn button.
          </p>

        </div>

        {/* Email */}

        <div className="space-y-2">

          <Label htmlFor="contactEmail">
            Contact Email
          </Label>

          <Input
            id="contactEmail"
            type="email"
            value={value.contactEmail}
            onChange={(e) =>
              updateField(
                "contactEmail",
                e.target.value
              )
            }
          />

        </div>

        {/* Summary */}

        <div className="space-y-2">

          <Label htmlFor="summary">
            Summary
          </Label>

          <Textarea
            id="summary"
            rows={6}
            value={value.summary}
            onChange={(e) =>
              updateField(
                "summary",
                e.target.value
              )
            }
          />

        </div>

        {/* Skills */}

        <TagInput
          label="Skills"
          placeholder="Laravel"
          description="Press Enter or click Add"
          value={value.skills}
          onChange={(skills) =>
            updateField(
              "skills",
              skills
            )
          }
        />

        {/* English translation */}

        <details className="rounded-lg border p-4">

          <summary className="cursor-pointer text-sm font-semibold">
            English translation (optional)
          </summary>

          <div className="mt-4 space-y-4">

            <div className="space-y-2">
              <Label htmlFor="fullNameEn">Full Name (EN)</Label>
              <Input
                id="fullNameEn"
                value={value.fullNameEn ?? ""}
                onChange={(e) => updateField("fullNameEn", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="roleEn">Role (EN)</Label>
              <Input
                id="roleEn"
                value={value.roleEn ?? ""}
                onChange={(e) => updateField("roleEn", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="locationEn">Location (EN)</Label>
              <Input
                id="locationEn"
                value={value.locationEn ?? ""}
                onChange={(e) => updateField("locationEn", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="availabilityEn">Availability (EN)</Label>
              <Input
                id="availabilityEn"
                placeholder="Open to work"
                value={value.availabilityEn ?? ""}
                onChange={(e) => updateField("availabilityEn", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="summaryEn">Summary (EN)</Label>
              <Textarea
                id="summaryEn"
                rows={6}
                value={value.summaryEn ?? ""}
                onChange={(e) => updateField("summaryEn", e.target.value)}
              />
            </div>

            <TagInput
              label="Skills (EN)"
              placeholder="Laravel"
              description="Press Enter or click Add"
              value={value.skillsEn ?? []}
              onChange={(skills) => updateField("skillsEn", skills)}
            />

          </div>

        </details>

      </CardContent>

    </Card>
  );
}