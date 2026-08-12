"use client";

import {
  Mail,
  MapPin,
  Calendar,
  Briefcase,
  Link as LinkIcon,
  Edit3,
  Crown,
  Star,
  Award,
} from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { PageHeader } from "@/components/dashboard/page-header";
import { currentUser, recentActivity } from "@/lib/mock-data";
import { getInitials, formatRelativeTime } from "@/lib/utils";

const achievements = [
  { icon: Crown, label: "Membre Pro", color: "from-amber-500 to-orange-500" },
  { icon: Star, label: "Top contributeur", color: "from-violet-500 to-purple-500" },
  { icon: Award, label: "1 an de présence", color: "from-blue-500 to-cyan-500" },
];

export default function ProfilePage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Mon profil" description="Votre profil public et vos réalisations." />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Profile card */}
        <Card className="lg:col-span-1">
          <CardContent className="flex flex-col items-center pt-6 text-center">
            <Avatar className="h-24 w-24 ring-4 ring-primary/20">
              <AvatarImage src={currentUser.avatarUrl} alt={currentUser.name} />
              <AvatarFallback className="text-2xl">{getInitials(currentUser.name)}</AvatarFallback>
            </Avatar>
            <h2 className="mt-4 text-xl font-bold">{currentUser.name}</h2>
            <p className="text-sm text-muted-foreground">Product Designer</p>
            <Badge variant="gradient" className="mt-2 gap-1">
              <Crown className="h-3 w-3" />
              Plan {currentUser.plan}
            </Badge>

            <Button variant="outline" className="mt-4 w-full">
              <Edit3 className="h-4 w-4" />
              Modifier le profil
            </Button>

            <Separator className="my-6" />

            <div className="w-full space-y-3 text-left">
              <div className="flex items-center gap-3 text-sm">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span>{currentUser.email}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span>Paris, France</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Briefcase className="h-4 w-4 text-muted-foreground" />
                <span>Nexus Inc.</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>Membre depuis janvier 2024</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <LinkIcon className="h-4 w-4 text-muted-foreground" />
                <a href="#" className="text-primary hover:underline">nexus.io/alex</a>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Right column */}
        <div className="space-y-6 lg:col-span-2">
          {/* Achievements */}
          <Card>
            <CardHeader>
              <CardTitle>Badges et réalisations</CardTitle>
              <CardDescription>Vos accomplissements</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-3">
              {achievements.map((a) => (
                <div key={a.label} className="flex flex-col items-center gap-2 rounded-xl border border-border p-4 text-center">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${a.color} shadow-lg`}>
                    <a.icon className="h-6 w-6 text-white" />
                  </div>
                  <p className="text-sm font-medium">{a.label}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Stats */}
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { label: "Projets créés", value: "47" },
              { label: "Tâches complétées", value: "1 284" },
              { label: "Membres invités", value: "23" },
            ].map((s) => (
              <Card key={s.label} className="p-5">
                <p className="text-3xl font-bold gradient-text">{s.value}</p>
                <p className="mt-1 text-sm text-muted-foreground">{s.label}</p>
              </Card>
            ))}
          </div>

          {/* Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Activité récente</CardTitle>
              <CardDescription>Vos dernières actions</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {recentActivity.slice(0, 5).map((activity) => (
                <div key={activity.id} className="flex gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={activity.avatar} alt={activity.user} />
                    <AvatarFallback>{getInitials(activity.user)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 border-b border-border pb-4 last:border-0 last:pb-0">
                    <p className="text-sm">
                      <span className="font-medium">{activity.user}</span>{" "}
                      <span className="text-muted-foreground">{activity.action}</span>{" "}
                      <span className="font-medium">{activity.target}</span>
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {formatRelativeTime(activity.time)}
                    </p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
